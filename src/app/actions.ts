"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { isValidSessionToken, SESSION_COOKIE } from "@/lib/auth";
import {
  CATEGORIES,
  createProduct,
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

async function parseProduct(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "") as Category;
  const description = String(formData.get("description") ?? "").trim();
  const price = Number(formData.get("price"));
  let imageUrl = String(formData.get("imageUrl") ?? "").trim();
  const isFeatured = formData.get("isFeatured") === "on";

  const file = formData.get("imageFile");
  if (file instanceof File && file.size > 0) {
    if (!file.type.startsWith("image/")) {
      throw new Error("Please upload an image file.");
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("Image must be smaller than 4 MB.");
    }
    imageUrl = await uploadProductImage(file);
  }

  if (
    !name ||
    !CATEGORIES.includes(category) ||
    !description ||
    !Number.isFinite(price) ||
    price <= 0 ||
    !imageUrl.startsWith("https://")
  ) {
    throw new Error("Please complete every product field with valid values.");
  }

  return { name, category, description, price, imageUrl, isFeatured };
}

function revalidateStore() {
  updateTag(PRODUCTS_TAG);
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();
  await createProduct(await parseProduct(formData));
  revalidateStore();
  redirect("/admin");
}

export async function updateProductAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) {
    throw new Error("Invalid product id.");
  }

  await updateProduct(id, await parseProduct(formData));
  revalidateStore();
  redirect("/admin");
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) {
    throw new Error("Invalid product id.");
  }

  await deleteProduct(id);
  revalidateStore();
  redirect("/admin");
}
