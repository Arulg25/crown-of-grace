"use client";

import Image from "next/image";
import { useActionState, useMemo, useOptimistic, useRef, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { bulkProductAction, setTrendingAction, type BulkState } from "@/app/actions";
import type { Category, Product } from "@/lib/products";
import RowActions from "./RowActions";

type DateRange = "all" | "today" | "7" | "30";

const DAY = 24 * 60 * 60 * 1000;
// Dates follow the shop's time zone so the server and the browser agree.
const TIME_ZONE = "Asia/Kolkata";
const dayKey = (time: number) => new Date(time).toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
const showDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: TIME_ZONE }) : "—";

function inRange(product: Product, range: DateRange, now: number) {
  if (range === "all") return true;
  if (!product.createdAt) return false;
  const added = Date.parse(product.createdAt);
  if (range === "today") return dayKey(added) === dayKey(now);
  return now - added <= Number(range) * DAY;
}

// Shows a crown placeholder when a product photo fails to load.
function TableImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className="table-image-fallback" role="img" aria-label={alt}>♕</span>;
  return <Image className="table-image" src={src} alt={alt} width={90} height={90} onError={() => setFailed(true)} />;
}

// One-click Trending on/off for a product. Shows the new state at once and
// reverts if saving fails.
function TrendingSwitch({ id, name, on }: { id: number; name: string; on: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(on);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={optimistic}
      aria-label={`Trending: ${name}`}
      title={error ? "Could not save. Try again." : optimistic ? "Trending: click to turn off" : "Click to mark as trending"}
      className={`trend-switch ${optimistic ? "on" : ""} ${pending ? "pending" : ""} ${error ? "error" : ""}`}
      onClick={() =>
        startTransition(async () => {
          setError(false);
          setOptimistic(!optimistic);
          try {
            await setTrendingAction(id, !optimistic);
          } catch {
            setError(true);
          }
        })
      }
    >
      <span className="trend-knob" aria-hidden="true" />
      <span className="trend-label">{optimistic ? "Trending" : "Off"}</span>
    </button>
  );
}

function BulkButton({ operation, children, className = "button button-ghost" }: { operation: string; children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} type="submit" name="operation" value={operation} disabled={pending}>
      {children}
    </button>
  );
}

export default function ProductTable({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [range, setRange] = useState<DateRange>("all");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const dialog = useRef<HTMLDialogElement>(null);
  // After a bulk action succeeds, clear the ticks and close the dialog.
  const [state, action] = useActionState<BulkState, FormData>(async (previous, formData) => {
    const result = await bulkProductAction(previous, formData);
    if (result.done) {
      setSelected(new Set());
      dialog.current?.close();
    }
    return result;
  }, {});
  // Read the clock only when a date filter is used, never during the first render.
  const [now, setNow] = useState(0);

  const visible = useMemo(() => {
    const words = query.trim().toLowerCase();
    return products.filter(
      (product) =>
        (category === "all" || product.category === category) &&
        inRange(product, range, now) &&
        (!words || `${product.name} ${product.description}`.toLowerCase().includes(words)),
    );
  }, [products, query, category, range, now]);

  const chosen = visible.filter((product) => selected.has(product.id));
  const allChosen = visible.length > 0 && chosen.length === visible.length;

  function toggle(id: number) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected(allChosen ? new Set() : new Set(visible.map((product) => product.id)));
  }

  const filtered = query || category !== "all" || range !== "all";

  return (
    <div className="product-table">
      <div className="table-toolbar">
        <label className="toolbar-search">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <input type="search" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search products" />
        </label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="all">All categories</option>
          {categories.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select
          value={range}
          onChange={(e) => {
            setNow(Date.now());
            setRange(e.target.value as DateRange);
          }}
          aria-label="Filter by date added"
        >
          <option value="all">Any date</option>
          <option value="today">Added today</option>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
        </select>
        {filtered && (
          <button type="button" className="toolbar-clear" onClick={() => { setQuery(""); setCategory("all"); setRange("all"); }}>
            Clear filters
          </button>
        )}
      </div>

      <form action={action}>
        {chosen.map((product) => <input key={product.id} type="hidden" name="ids" value={product.id} />)}
        <div className={`bulk-bar ${chosen.length ? "open" : ""}`} aria-hidden={!chosen.length} inert={!chosen.length}>
          <strong>{chosen.length} selected</strong>
          <div className="bulk-actions">
            <BulkButton operation="feature">✦ Mark trending</BulkButton>
            <BulkButton operation="unfeature">Remove trending</BulkButton>
            <button type="button" className="button button-danger" onClick={() => dialog.current?.showModal()}>
              Delete
            </button>
            <button type="button" className="toolbar-clear" onClick={() => setSelected(new Set())}>Cancel</button>
          </div>
        </div>

        <dialog ref={dialog} className="confirm-dialog" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
          <h3>Delete {chosen.length} product{chosen.length === 1 ? "" : "s"}?</h3>
          <p>They will be removed from the shop, along with their photos.</p>
          <div className="confirm-actions">
            <button className="button button-ghost" type="button" onClick={() => dialog.current?.close()}>No</button>
            <BulkButton operation="delete" className="button button-danger">Yes, delete</BulkButton>
          </div>
        </dialog>
      </form>

      {(state.done || state.error) && (
        <p className={`bulk-message ${state.error ? "error" : ""}`} role="status">{state.error ?? state.done}</p>
      )}

      <p className="table-count">
        Showing {visible.length} of {products.length} products
      </p>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th className="table-check">
                <input type="checkbox" checked={allChosen} onChange={toggleAll} aria-label="Select all shown products" />
              </th>
              <th className="table-sno">S.No</th><th>Image</th><th>Name</th><th>Category</th><th>Description</th>
              <th>Price</th><th>Trending</th><th>Added</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr><td colSpan={10} className="table-empty">No products match these filters.</td></tr>
            )}
            {visible.map((product, index) => (
              <tr key={product.id} className={selected.has(product.id) ? "is-selected" : ""}>
                <td className="table-check">
                  <input type="checkbox" checked={selected.has(product.id)} onChange={() => toggle(product.id)} aria-label={`Select ${product.name}`} />
                </td>
                <td className="table-sno">{index + 1}</td>
                <td className="table-image-cell">
                  <a href={product.imageUrl} target="_blank" rel="noreferrer" title="Open full image">
                    <TableImage src={product.imageUrl} alt={product.name} />
                    {product.images.length > 1 && <span className="table-photo-count">{product.images.length}</span>}
                  </a>
                </td>
                <td className="table-name"><strong>{product.name}</strong></td>
                <td><span className="table-badge">{product.category}</span></td>
                <td className="table-description">{product.description}</td>
                <td className="table-price">₹{product.price.toLocaleString("en-IN")}</td>
                <td>
                  <TrendingSwitch id={product.id} name={product.name} on={product.isFeatured} />
                </td>
                <td className="table-date">{showDate(product.createdAt)}</td>
                <td className="table-actions-cell">
                  <RowActions id={product.id} name={product.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
