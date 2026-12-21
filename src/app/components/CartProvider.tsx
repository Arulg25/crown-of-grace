"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/lib/products";

export type CartLine = Product & { quantity: number };

type CartContextValue = {
  cart: CartLine[];
  cartCount: number;
  cartTotal: number;
  addToCart: (product: Product) => void;
  removeFromCart: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const CART_KEY = "crown-of-grace-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_KEY);
      if (saved) {
        setCart(JSON.parse(saved) as CartLine[]);
      }
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }
  }, [cart, hydrated]);

  const value = useMemo<CartContextValue>(() => {
    const addToCart = (product: Product) => {
      setCart((current) => {
        const existing = current.find((item) => item.id === product.id);
        return existing
          ? current.map((item) =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + 1 }
                : item,
            )
          : [...current, { ...product, quantity: 1 }];
      });
    };

    return {
      cart,
      cartCount: cart.reduce((count, item) => count + item.quantity, 0),
      cartTotal: cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      ),
      addToCart,
      removeFromCart: (id) =>
        setCart((current) => current.filter((item) => item.id !== id)),
      updateQuantity: (id, quantity) =>
        setCart((current) =>
          quantity <= 0
            ? current.filter((item) => item.id !== id)
            : current.map((item) =>
                item.id === id
                  ? { ...item, quantity: Math.min(quantity, 10) }
                  : item,
              ),
        ),
      clearCart: () => setCart([]),
    };
  }, [cart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider.");
  }
  return context;
}
