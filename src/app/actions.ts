"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { isValidSessionToken, SESSION_COOKIE } from "@/lib/auth";
import {
  addCategory,
  createProduct,
  isCategory,
  deleteProduct,
  deleteProducts,
  getProductImages,
  MAX_PRODUCT_IMAGES,
  PRODUCTS_TAG,
  setFeatured,
  type Category,
  updateProduct,
  uploadProductImage,
} from "@/lib/products";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

async function requireAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!isValidSessionToken(token)) {
    redirect("/login");
  }
}

// Checks the form and returns the product fields, the existing images to keep
// (only ones the product already has) and the new image files. New files are
// uploaded by the caller only after this passes, so a rejected form leaves no
// stray file in Blob.
async function parseProduct(formData: FormData, currentImages: string[] = []) {
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "") as Category;
  const description = String(formData.get("description") ?? "").trim();
  const price = Number(formData.get("price"));
  const isFeatured = formData.get("isFeatured") === "on";
  const keep = formData
    .getAll("keepImages")
    .map(String)
    .filter((url, index, all) => currentImages.includes(url) && all.indexOf(url) === index);
  const files = formData
    .getAll("imageFiles")
    .filter((file): file is File => file instanceof File && file.size > 0);

  if (
    !name ||
    !(await isCategory(category)) ||
    !description ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    throw new Error("Please complete every product field with valid values.");
  }
  if (files.some((file) => !file.type.startsWith("image/"))) {
    throw new Error("Please upload image files only.");
  }
  if (files.some((file) => file.size > MAX_IMAGE_BYTES)) {
    throw new Error("Each image must be smaller than 4 MB.");
  }
  if (keep.length + files.length === 0) {
    throw new Error("Please add at least one product image.");
  }
  if (keep.length + files.length > MAX_PRODUCT_IMAGES) {
    throw new Error(`A product can have up to ${MAX_PRODUCT_IMAGES} images.`);
  }

  return { fields: { name, category, description, price, isFeatured }, keep, files };
}

function revalidateStore() {
  updateTag(PRODUCTS_TAG);
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();
  const { fields, files } = await parseProduct(formData);
  const images = await Promise.all(files.map(uploadProductImage));
  await createProduct({ ...fields, images });
  revalidateStore();
  redirect("/admin?status=added");
}

export async function updateProductAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) {
    throw new Error("Invalid product id.");
  }

  // Kept images stay in their order; new ones are added after them.
  const { fields, keep, files } = await parseProduct(formData, await getProductImages(id));
  const added = await Promise.all(files.map(uploadProductImage));
  await updateProduct(id, { ...fields, images: [...keep, ...added] });
  revalidateStore();
  redirect("/admin?status=updated");
}

// Turns Trending on or off for one product from the admin table switch.
export async function setTrendingAction(id: number, isTrending: boolean) {
  await requireAdmin();
  if (!Number.isInteger(id)) throw new Error("Invalid product id.");
  await setFeatured([id], isTrending);
  revalidateStore();
}

export type BulkState ={ error?: string; done?: string };

// Runs one action on every product ticked in the admin table.
export async function bulkProductAction(_prev: BulkState, formData: FormData): Promise<BulkState> {
  await requireAdmin();
  const ids = [...new Set(formData.getAll("ids").map(Number).filter(Number.isInteger))];
  const operation = String(formData.get("operation"));
  if (ids.length === 0) return { error: "Select at least one product." };

  const count = `${ids.length} product${ids.length === 1 ? "" : "s"}`;
  try {
    if (operation === "delete") await deleteProducts(ids);
    else if (operation === "feature") await setFeatured(ids, true);
    else if (operation === "unfeature") await setFeatured(ids, false);
    else return { error: "Unknown action." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not update the products." };
  }
  revalidateStore();
  const verb = operation === "delete" ? "deleted" : operation === "feature" ? "marked as trending" : "removed from trending";
  return { done: `${count} ${verb}.` };
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) {
    throw new Error("Invalid product id.");
  }

  await deleteProduct(id);
  revalidateStore();
  redirect("/admin?status=deleted");
}

export type CategoryState = { error?: string; added?: string };

export async function addCategoryAction(
  _prev: CategoryState,
  formData: FormData,
): Promise<CategoryState> {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ");
  try {
    await addCategory(name);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not add the category." };
  }
  revalidateStore();
  return { added: name };
}
