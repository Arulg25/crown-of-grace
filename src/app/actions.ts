"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  CATEGORIES,
  createProduct,
  deleteProduct,
  type Category,
  updateProduct,
} from "@/lib/products";

function parseProduct(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "") as Category;
  const description = String(formData.get("description") ?? "").trim();
  const price = Number(formData.get("price"));
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();
  const isFeatured = formData.get("isFeatured") === "on";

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
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/admin");
}

export async function createProductAction(formData: FormData) {
  createProduct(parseProduct(formData));
  revalidateStore();
  redirect("/admin");
}

export async function updateProductAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) {
    throw new Error("Invalid product id.");
  }

  updateProduct(id, parseProduct(formData));
  revalidateStore();
  revalidatePath(`/catalog/${id}`);
  redirect("/admin");
}

export async function deleteProductAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) {
    throw new Error("Invalid product id.");
  }

  deleteProduct(id);
  revalidateStore();
  revalidatePath(`/catalog/${id}`);
  redirect("/admin");
}
