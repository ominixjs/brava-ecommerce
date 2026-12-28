"use client";

import { useActionState } from "react";
import { subscribeAction, type NewsletterState } from "@/app/actions";

export function NewsletterForm() {
  const [state, formAction, pending] = useActionState<NewsletterState, FormData>(
    subscribeAction,
    null,
  );

  return (
    <form action={formAction} className="mt-8 max-w-sm">
      <label className="field-label" htmlFor="newsletter-email">
        Novidades
      </label>
      <div className="flex gap-2">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          placeholder="seu@email.com"
          className="field"
          required
        />
        <button type="submit" className="btn btn-quiet shrink-0 px-5" disabled={pending}>
          {pending ? "Enviando" : "Assinar"}
        </button>
      </div>
      {state ? (
        <p className={`mt-3 text-sm ${state.ok ? "text-stone" : "text-clay"}`}>{state.message}</p>
      ) : null}
    </form>
  );
}
