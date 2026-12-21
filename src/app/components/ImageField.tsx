"use client";

import { useEffect, useState } from "react";

// Shows the product's current image and a preview of a newly chosen one.
export default function ImageField({ currentUrl }: { currentUrl?: string }) {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const shown = preview ?? currentUrl;

  return (
    <label>
      <span>{currentUrl ? "Image" : "Upload image"}</span>
      {shown && (
        <div className="image-preview">
          {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a picked file */}
          <img src={shown} alt="Product image preview" />
          <small>{preview ? "New image (saved when you click Save)" : "Current image"}</small>
        </div>
      )}
      <input
        name="imageFile"
        type="file"
        accept="image/*"
        required={!currentUrl}
        onChange={(event) => {
          const file = event.target.files?.[0];
          setPreview(file ? URL.createObjectURL(file) : null);
        }}
      />
      <small>
        {currentUrl ? "Choose a file only to change the image." : "JPG, PNG or WebP, up to 4 MB."}
      </small>
    </label>
  );
}
