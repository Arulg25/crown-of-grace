"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

const MESSAGES: Record<string, string> = {
  added: "Product added.",
  updated: "Product updated.",
  deleted: "Product deleted.",
};

// Shows a short message after a save, e.g. /admin?status=updated.
export default function StatusToast() {
  const status = useSearchParams().get("status");
  const router = useRouter();
  const pathname = usePathname();
  const message = status ? MESSAGES[status] : undefined;

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => router.replace(pathname, { scroll: false }), 3500);
    return () => clearTimeout(timer);
  }, [message, pathname, router]);

  if (!message) return null;
  return (
    <div className="status-toast" role="status">
      ✓ {message}
    </div>
  );
}
