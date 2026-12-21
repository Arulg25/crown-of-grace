import { cacheLife, cacheTag } from "next/cache";
import {
  deleteFile,
  hasStorage,
  isStoredFile,
  readLatest,
  saveNewVersion,
  uploadPublicFile,
} from "@/lib/blob-store";

export type Category = string;

export type Product = {
  id: number;
  name: string;
  category: Category;
  description: string;
  price: number;
  /** Cover image: always images[0]. Kept for pages and carts that show one image. */
  imageUrl: string;
  /** Every image of the product, cover first, up to MAX_PRODUCT_IMAGES. */
  images: string[];
  isFeatured: boolean;
  isActive: boolean;
  /** When the product was added (ISO time). Missing on products saved before dates were kept. */
  createdAt?: string;
};

export const MAX_PRODUCT_IMAGES = 10;

// Two starter photos were removed from Unsplash; saved copies of them are
// swapped for working photos when read.
const REPLACED_PHOTOS: Record<string, string> = {
  "https://images.unsplash.com/photo-1599459183200-59c7687f70b4?auto=format&fit=crop&w=900&q=85": "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1603561596112-db1d8d2d7b29?auto=format&fit=crop&w=900&q=85": "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=85",
};

export type ProductInput = Omit<Product, "id" | "isActive" | "imageUrl" | "createdAt">;

const DEFAULT_CATEGORIES: Category[] = ["Chains", "Earrings", "Bangles"];
const CATEGORIES_FOLDER = "data/categories/";
export const MAX_CATEGORY_LENGTH = 30;

const initialProducts: Product[] = ([
  {
    id: 1,
    name: "Rose Gold Bridal Chain",
    category: "Chains",
    description:
      "A graceful rose-gold chain with crystal drops, made for weddings and celebrations.",
    price: 2499,
    imageUrl:
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85",
    isFeatured: true,
    isActive: true,
  },
  {
    id: 2,
    name: "Pearl Crown Earrings",
    category: "Earrings",
    description:
      "A regal pearl earring set with a soft blush finish and delicate handcrafted detail.",
    price: 1899,
    imageUrl:
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=85",
    isFeatured: true,
    isActive: true,
  },
  {
    id: 3,
    name: "Blush Crystal Chain Bangle",
    category: "Bangles",
    description:
      "A sparkling chain-style bangle with blush stones and an elegant secure clasp.",
    price: 1299,
    imageUrl:
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=85",
    isFeatured: true,
    isActive: true,
  },
  {
    id: 4,
    name: "Classic Gold Chain",
    category: "Chains",
    description:
      "A timeless gold-tone chain with a polished finish for everyday grace.",
    price: 999,
    imageUrl:
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85",
    isFeatured: false,
    isActive: true,
  },
  {
    id: 5,
    name: "Ruby Heart Earrings",
    category: "Earrings",
    description:
      "A romantic pair of heart-shaped earrings with ruby accents and fine pearl detailing.",
    price: 1599,
    imageUrl:
      "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=900&q=85",
    isFeatured: false,
    isActive: true,
  },
  {
    id: 6,
    name: "Pearl Line Bangle",
    category: "Bangles",
    description:
      "A clean pearl-line bangle designed for parties, weddings and gifting.",
    price: 1199,
    imageUrl:
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=85",
    isFeatured: false,
    isActive: true,
  },
] as Omit<Product, "images">[]).map(withImages);

// Older saved products have only imageUrl; newer ones have images.
function withImages(product: Omit<Product, "images"> & { images?: string[] }): Product {
  const images = (product.images?.length ? product.images : [product.imageUrl]).map((url) => REPLACED_PHOTOS[url] ?? url);
  return { ...product, images, imageUrl: images[0] };
}

// Products are stored as JSON in Vercel Blob (or local files during local
// development; see blob-store.ts). On Vercel without a Blob store the starter
// products are shown and saving is disabled.
export const PRODUCTS_TAG = "products";
const PRODUCTS_FOLDER = "data/products/";
const NOT_CONNECTED =
  "Vercel Blob is not connected. In Vercel, open the project's Storage tab, connect a Blob store, then redeploy.";

// Reads straight from Blob; used before saving so changes build on the latest data.
async function loadProducts(): Promise<Product[]> {
  if (!hasStorage()) return initialProducts;
  const saved = await readLatest(PRODUCTS_FOLDER);
  if (!saved) return initialProducts;
  return (JSON.parse(saved) as Product[]).map((product) =>
    withImages(
      product.category === LEGACY_EARRINGS
        ? { ...product, category: "Earrings", name: product.name.replace(/\bKamalan\b/g, "Earrings"), description: product.description.replace(/\bKamalan\b/g, "earrings") }
        : product,
    ),
  );
}

// "Kamalan" was the original name of the Earrings category; data saved
// before the rename is read as Earrings.
const LEGACY_EARRINGS = "Kamalan";

// Cached copy for pages; saving products refreshes it through PRODUCTS_TAG.
async function readAllProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("max");
  return loadProducts();
}

async function writeAllProducts(products: Product[]) {
  if (!hasStorage()) throw new Error(NOT_CONNECTED);
  await saveNewVersion(PRODUCTS_FOLDER, JSON.stringify(products), {
    contentType: "application/json",
    keep: 5,
  });
}

export async function uploadProductImage(file: File): Promise<string> {
  if (!hasStorage()) throw new Error(NOT_CONNECTED);
  return uploadPublicFile(`products/${file.name}`, file);
}

// Categories live next to products in Blob and share PRODUCTS_TAG for refreshes.
async function loadCategories(): Promise<Category[]> {
  if (!hasStorage()) return DEFAULT_CATEGORIES;
  const saved = await readLatest(CATEGORIES_FOLDER);
  if (!saved) return DEFAULT_CATEGORIES;
  return (JSON.parse(saved) as Category[]).map((name) => (name === LEGACY_EARRINGS ? "Earrings" : name));
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("max");
  return loadCategories();
}

export async function isCategory(name: string) {
  return (await loadCategories()).includes(name);
}

export async function addCategory(input: string): Promise<void> {
  const name = input.trim().replace(/\s+/g, " ");
  if (!name || name.length > MAX_CATEGORY_LENGTH) {
    throw new Error(`Category name must be 1–${MAX_CATEGORY_LENGTH} characters.`);
  }
  if (!hasStorage()) throw new Error(NOT_CONNECTED);
  const categories = await loadCategories();
  if (categories.some((existing) => existing.toLowerCase() === name.toLowerCase())) {
    throw new Error(`"${name}" is already a category.`);
  }
  await saveNewVersion(CATEGORIES_FOLDER, JSON.stringify([...categories, name]), {
    contentType: "application/json",
    keep: 3,
  });
}

export async function getProducts(): Promise<Product[]> {
  const products = await readAllProducts();
  return products.filter((product) => product.isActive);
}

export async function getProduct(id: number): Promise<Product | undefined> {
  const products = await readAllProducts();
  return products.find((product) => product.id === id && product.isActive);
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const products = await loadProducts();
  const product: Product = {
    ...input,
    imageUrl: input.images[0],
    id: products.reduce((max, item) => Math.max(max, item.id), 0) + 1,
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  await writeAllProducts([...products, product]);
  return product;
}

/** The product's current images, to check which ones an edit form may keep. */
export async function getProductImages(id: number): Promise<string[]> {
  return (await loadProducts()).find((product) => product.id === id)?.images ?? [];
}

async function deleteStoredImages(urls: string[]) {
  await Promise.all(urls.filter(isStoredFile).map((url) => deleteFile(url).catch(() => {})));
}

export async function updateProduct(id: number, input: ProductInput): Promise<Product> {
  const products = await loadProducts();
  const existing = products.find((product) => product.id === id);
  if (!existing) {
    throw new Error("Product not found.");
  }

  const updated: Product = { ...existing, ...input, imageUrl: input.images[0] };
  await writeAllProducts(products.map((product) => (product.id === id ? updated : product)));
  await deleteStoredImages(existing.images.filter((url) => !updated.images.includes(url)));
  return updated;
}

export async function deleteProduct(id: number): Promise<void> {
  await deleteProducts([id]);
}

export async function deleteProducts(ids: number[]): Promise<void> {
  const products = await loadProducts();
  const targets = products.filter((product) => ids.includes(product.id) && product.isActive);
  await writeAllProducts(
    products.map((product) => (ids.includes(product.id) ? { ...product, isActive: false } : product)),
  );
  await deleteStoredImages(targets.flatMap((product) => product.images));
}

export async function setFeatured(ids: number[], isFeatured: boolean): Promise<void> {
  const products = await loadProducts();
  await writeAllProducts(
    products.map((product) => (ids.includes(product.id) ? { ...product, isFeatured } : product)),
  );
}
