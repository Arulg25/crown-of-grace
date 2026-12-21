export type Category = "Chains" | "Kamalan" | "Bangles";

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

type ProductStore = {
  crownOfGraceProducts?: Product[];
};

const store = globalThis as typeof globalThis & ProductStore;
store.crownOfGraceProducts ??= initialProducts.map((product) => ({ ...product }));

export function getProducts(): Product[] {
  return (store.crownOfGraceProducts ?? [])
    .filter((product) => product.isActive)
    .map((product) => ({ ...product }));
}

export function getProduct(id: number): Product | undefined {
  return store.crownOfGraceProducts
    ?.find((product) => product.id === id && product.isActive)
    ? { ...store.crownOfGraceProducts.find((product) => product.id === id)! }
    : undefined;
}

export function createProduct(input: ProductInput): Product {
  const products = store.crownOfGraceProducts ?? [];
  const product: Product = {
    ...input,
    id: products.reduce((max, item) => Math.max(max, item.id), 0) + 1,
    isActive: true,
  };
  store.crownOfGraceProducts = [...products, product];
  return { ...product };
}

export function updateProduct(id: number, input: ProductInput): Product {
  const products = store.crownOfGraceProducts ?? [];
  const index = products.findIndex((product) => product.id === id);
  if (index === -1) {
    throw new Error("Product not found.");
  }

  const updated = { ...products[index], ...input };
  const next = [...products];
  next[index] = updated;
  store.crownOfGraceProducts = next;
  return { ...updated };
}

export function deleteProduct(id: number): void {
  const products = store.crownOfGraceProducts ?? [];
  store.crownOfGraceProducts = products.map((product) =>
    product.id === id ? { ...product, isActive: false } : product,
  );
}
