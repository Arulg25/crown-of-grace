"use client";

import Image from "next/image";
import { useState } from "react";

// A product photo that shows an elegant placeholder if the image fails to load.
export default function ProductImage({ src, alt, sizes }: { src: string; alt: string; sizes: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="image-fallback" role="img" aria-label={alt}>
        <span aria-hidden="true">♕</span>
        <small>Photo coming soon</small>
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} onError={() => setFailed(true)} />;
}
