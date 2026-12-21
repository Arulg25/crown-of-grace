"use client";

import { useState } from "react";
import { useCart } from "@/app/components/CartProvider";
import type { Product } from "@/lib/products";

export default function AddToBag({
  product,
  className = "",
}: {
  product: Product;
  className?: string;
}) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  return (
    <button
      className={className}
      type="button"
      onClick={() => {
        addToCart(product);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1200);
      }}
    >
      {added ? "Added ✓" : "Add to bag"}
    </button>
  );
}
