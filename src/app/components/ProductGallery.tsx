"use client";

import Image from "next/image";
import { useState } from "react";

export default function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div className="gallery">
      <div className="detail-image">
        <Image key={current} className="gallery-main" src={current} alt={name} fill sizes="(max-width: 900px) 100vw, 50vw" loading="eager" />
        {images.length > 1 && (
          <>
            <button type="button" className="gallery-arrow gallery-prev" aria-label="Previous photo"
              onClick={() => setActive((active - 1 + images.length) % images.length)}>‹</button>
            <button type="button" className="gallery-arrow gallery-next" aria-label="Next photo"
              onClick={() => setActive((active + 1) % images.length)}>›</button>
            <span className="gallery-count">{active + 1} / {images.length}</span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="gallery-thumbs">
          {images.map((url, index) => (
            <button
              key={url}
              type="button"
              className={index === active ? "active" : ""}
              onClick={() => setActive(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-current={index === active}
            >
              <Image src={url} alt="" width={80} height={80} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
