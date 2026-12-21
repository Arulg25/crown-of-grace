"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { deleteProductAction } from "@/app/actions";

function YesButton() {
  const { pending } = useFormStatus();
  return (
    <button className="button button-danger" type="submit" disabled={pending}>
      {pending ? "Deleting…" : "Yes, delete"}
    </button>
  );
}

export default function RowActions({ id, name }: { id: number; name: string }) {
  // Where the menu opens, in viewport pixels; null while closed. The menu is
  // fixed-positioned so the table's scroll box cannot clip it.
  const [position, setPosition] = useState<{ top: number; right: number } | null>(null);
  const open = position !== null;
  const menu = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  function toggle(button: HTMLButtonElement) {
    if (open) return setPosition(null);
    const rect = button.getBoundingClientRect();
    const menuHeight = 100;
    const below = rect.bottom + 6;
    setPosition({
      top: below + menuHeight > window.innerHeight ? rect.top - menuHeight - 6 : below,
      right: window.innerWidth - rect.right,
    });
  }

  // Close the menu on an outside click, Escape, scroll or resize.
  useEffect(() => {
    if (!open) return;
    const close = () => setPosition(null);
    const onClick = (event: MouseEvent) => {
      if (!menu.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  return (
    <div className="row-menu" ref={menu}>
      <button
        className="icon-button"
        type="button"
        title="Actions"
        aria-label={`Actions for ${name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(event) => toggle(event.currentTarget)}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="5" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="12" cy="19" r="2" />
        </svg>
      </button>

      {position && (
        <div className="row-menu-list" role="menu" style={position}>
          <Link role="menuitem" href={`/admin/${id}/edit`} aria-label={`Edit ${name}`}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
            Edit
          </Link>
          <button
            role="menuitem"
            type="button"
            className="danger"
            aria-label={`Delete ${name}`}
            onClick={() => {
              setPosition(null);
              dialog.current?.showModal();
            }}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14H6L5 6" />
              <path d="M10 11v6M14 11v6" />
            </svg>
            Delete
          </button>
        </div>
      )}

      <dialog ref={dialog} className="confirm-dialog" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        <h3>Delete this product?</h3>
        <p>
          <strong>{name}</strong> will be removed from the shop.
        </p>
        <form action={deleteProductAction} className="confirm-actions">
          <input type="hidden" name="id" value={id} />
          <button className="button button-ghost" type="button" onClick={() => dialog.current?.close()}>
            No
          </button>
          <YesButton />
        </form>
      </dialog>
    </div>
  );
}
