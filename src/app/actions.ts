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
  PRODUCTS_TAG,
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

// Checks the form and returns the product fields plus the chosen image, if any.
// The image is uploaded by the caller only after this passes, so a rejected
// form leaves no stray file in Blob.
async function parseProduct(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "") as Category;
  const description = String(formData.get("description") ?? "").trim();
  const price = Number(formData.get("price"));
  const isFeatured = formData.get("isFeatured") === "on";
  const file = formData.get("imageFile");
  const image = file instanceof File && file.size > 0 ? file : null;

  if (
    !name ||
    !(await isCategory(category)) ||
    !description ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    throw new Error("Please complete every product field with valid values.");
  }
  if (image && !image.type.startsWith("image/")) {
    throw new Error("Please upload an image file.");
  }
  if (image && image.size > MAX_IMAGE_BYTES) {
    throw new Error("Image must be smaller than 4 MB.");
  }

  return { fields: { name, category, description, price, isFeatured }, image };
}

function revalidateStore() {
  updateTag(PRODUCTS_TAG);
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();
  const { fields, image } = await parseProduct(formData);
  if (!image) throw new Error("Please choose a product image.");
  await createProduct({ ...fields, imageUrl: await uploadProductImage(image) });
  revalidateStore();
  redirect("/admin?status=added");
}

export async function updateProductAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) {
    throw new Error("Invalid product id.");
  }

  // Without a new image the product keeps the one it has.
  const { fields, image } = await parseProduct(formData);
  await updateProduct(id, image ? { ...fields, imageUrl: await uploadProductImage(image) } : fields);
  revalidateStore();
  redirect("/admin?status=updated");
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
