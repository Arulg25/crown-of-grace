"use client";

import { useEffect, useRef, useState } from "react";

type Item =
  | { kind: "saved"; key: string; url: string }
  | { kind: "new"; key: string; file: File; preview: string };

// Longest side of an uploaded photo. Phone photos are resized to this before
// upload, so ten of them fit in one request (Vercel accepts 4.5 MB).
const MAX_SIDE = 1400;

async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

// Manages a product's photos: the saved ones (sent back as keepImages) and
// newly picked ones (sent as imageFiles). The first photo is the cover.
export default function ImageField({ currentImages = [], max }: { currentImages?: string[]; max: number }) {
  const [items, setItems] = useState<Item[]>(() =>
    currentImages.map((url) => ({ kind: "saved", key: url, url })),
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const filesInput = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  // The hidden file input always holds exactly the new photos still listed.
  useEffect(() => {
    if (!filesInput.current) return;
    const transfer = new DataTransfer();
    for (const item of items) if (item.kind === "new") transfer.items.add(item.file);
    filesInput.current.files = transfer.files;
  }, [items]);

  useEffect(
    () => () => {
      for (const item of items) if (item.kind === "new") URL.revokeObjectURL(item.preview);
    },
    // Only on unmount; removed items are revoked in remove().
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  async function add(files: FileList | null) {
    if (!files?.length) return;
    const room = max - items.length;
    const picked = [...files].filter((file) => file.type.startsWith("image/"));
    setMessage(picked.length > room ? `Only ${max} photos per product: ${picked.length - room} not added.` : "");
    setBusy(true);
    const ready = await Promise.all(picked.slice(0, Math.max(room, 0)).map(shrink));
    setBusy(false);
    setItems((current) => [
      ...current,
      ...ready.map((file) => ({
        kind: "new" as const,
        key: `${file.name}-${Math.random()}`,
        file,
        preview: URL.createObjectURL(file),
      })),
    ]);
    if (picker.current) picker.current.value = "";
  }

  function remove(key: string) {
    setItems((current) =>
      current.filter((item) => {
        if (item.key !== key) return true;
        if (item.kind === "new") URL.revokeObjectURL(item.preview);
        return false;
      }),
    );
    setMessage("");
  }

  return (
    <div className="full-width image-field">
      <span className="image-field-label">
        Photos <small>{items.length} / {max}</small>
      </span>
      {items.length > 0 && (
        <ul className="image-grid">
          {items.map((item, index) => (
            <li key={item.key}>
              {/* eslint-disable-next-line @next/next/no-img-element -- saved URLs and local previews */}
              <img src={item.kind === "saved" ? item.url : item.preview} alt={`Product photo ${index + 1}`} />
              {index === 0 && <span className="image-cover">Cover</span>}
              {item.kind === "new" && <span className="image-new">New</span>}
              <button type="button" className="image-remove" onClick={() => remove(item.key)} aria-label={`Remove photo ${index + 1}`}>
                ×
              </button>
              {item.kind === "saved" && <input type="hidden" name="keepImages" value={item.url} />}
            </li>
          ))}
        </ul>
      )}
      {items.length < max && (
        <label className="image-drop">
          <input
            ref={picker}
            type="file"
            accept="image/*"
            multiple
            required={items.length === 0}
            disabled={busy}
            onChange={(event) => add(event.target.files)}
          />
          <strong>{busy ? "Preparing photos…" : "+ Add photos"}</strong>
          <small>Up to {max} photos. The first one is the cover. Changes are saved when you click Save.</small>
        </label>
      )}
      {message && <small className="image-message">{message}</small>}
      <input ref={filesInput} type="file" name="imageFiles" multiple hidden />
    </div>
  );
}
