"use client";

import { useActionState } from "react";
import { addCategoryAction, type CategoryState } from "@/app/actions";

export default function CategoryForm({ maxLength }: { maxLength: number }) {
  const [state, formAction, pending] = useActionState<CategoryState, FormData>(addCategoryAction, {});

  return (
    <form action={formAction} className="category-form">
      <input name="name" placeholder="New category, e.g. Hair Clips" maxLength={maxLength} required />
      <button className="button button-primary" type="submit" disabled={pending}>
        {pending ? "Adding…" : "+ Add category"}
      </button>
      {state.error && <p className="login-error" role="alert">{state.error}</p>}
      {state.added && <p className="login-success" role="status">“{state.added}” added.</p>}
    </form>
  );
}
