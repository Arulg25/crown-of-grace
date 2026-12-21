"use client";

import Link from "next/link";
import { useRef } from "react";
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
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <div className="table-actions">
      <Link className="icon-button" href={`/admin/${id}/edit`} title="Edit" aria-label={`Edit ${name}`}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      </Link>
      <button
        className="icon-button danger"
        type="button"
        title="Delete"
        aria-label={`Delete ${name}`}
        onClick={() => dialog.current?.showModal()}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="M19 6l-1 14H6L5 6" />
          <path d="M10 11v6M14 11v6" />
        </svg>
      </button>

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
