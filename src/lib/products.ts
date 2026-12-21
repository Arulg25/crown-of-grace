import { cacheLife, cacheTag } from "next/cache";
import { del, get, put } from "@vercel/blob";

export type Category ="Chains" | "Kamalan" | "Bangles";

export type Product = {
  id: number;
  name: string;
  category: Category;
  description: string;
  price: number;
  imageUrl: string;
  isFeatured: boolean;
  isActive: boolean;
};

export type ProductInput = Omit<Product, "id" | "isActive">;

export const CATEGORIES: Category[] = ["Chains", "Kamalan", "Bangles"];

const initialProducts: Product[] = [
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
    name: "Pearl Crown Kamalan",
    category: "Kamalan",
    description:
      "A royal pearl Kamalan with a soft blush finish and delicate handcrafted detail.",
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
    name: "Ruby Heart Kamalan",
    category: "Kamalan",
    description:
      "A romantic heart-shaped Kamalan with ruby accents and fine pearl detailing.",
    price: 1599,
    imageUrl:
      "https://images.unsplash.com/photo-1599459183200-59c7687f70b4?auto=format&fit=crop&w=900&q=85",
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
      "https://images.unsplash.com/photo-1603561596112-db1d8d2d7b29?auto=format&fit=crop&w=900&q=85",
    isFeatured: false,
    isActive: true,
  },
];

// Products are stored as one JSON file in Vercel Blob. Without a Blob token
// (e.g. local dev before `vercel env pull`) the starter products are used
// read-only.
export const PRODUCTS_TAG = "products";
const PRODUCTS_PATH = "data/products.json";

function hasBlobStore() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function readAllProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("max");

  if (!hasBlobStore()) return initialProducts;

  const result = await get(PRODUCTS_PATH, { access: "public", useCache: false });
  if (!result || result.statusCode !== 200) return initialProducts;
  return JSON.parse(await new Response(result.stream).text()) as Product[];
}

async function writeAllProducts(products: Product[]) {
  if (!hasBlobStore()) {
    throw new Error(
      "Vercel Blob is not connected. Add a Blob store to the project so BLOB_READ_WRITE_TOKEN is set.",
    );
  }
  await put(PRODUCTS_PATH, JSON.stringify(products), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

export async function uploadProductImage(file: File): Promise<string> {
  if (!hasBlobStore()) {
    throw new Error("Vercel Blob is not connected, so images cannot be uploaded.");
  }
  const blob = await put(`products/${file.name}`, file, {
    access: "public",
    addRandomSuffix: true,
    contentType: file.type,
  });
  return blob.url;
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
  const products = await readAllProducts();
  const product: Product = {
    ...input,
    id: products.reduce((max, item) => Math.max(max, item.id), 0) + 1,
    isActive: true,
  };
  await writeAllProducts([...products, product]);
  return product;
}

export async function updateProduct(id: number, input: ProductInput): Promise<Product> {
  const products = await readAllProducts();
  const existing = products.find((product) => product.id === id);
  if (!existing) {
    throw new Error("Product not found.");
  }

  const updated = { ...existing, ...input };
  await writeAllProducts(products.map((product) => (product.id === id ? updated : product)));
  return updated;
}

export async function deleteProduct(id: number): Promise<void> {
  const products = await readAllProducts();
  const target = products.find((product) => product.id === id);
  await writeAllProducts(
    products.map((product) => (product.id === id ? { ...product, isActive: false } : product)),
  );
  if (target?.imageUrl.includes(".blob.vercel-storage.com")) {
    await del(target.imageUrl).catch(() => {});
  }
}
