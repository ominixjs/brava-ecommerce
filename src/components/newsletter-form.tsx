"use client";

import { useState, type FormEvent } from "react";
import { subscribeNewsletter } from "@/lib/orders";

export function NewsletterForm() {
  const [state, setState] = useState<{ ok: boolean; message: string } | null>(null);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    setState(subscribeNewsletter(email));
  };

  return (
    <form onSubmit={onSubmit} className="mt-8 max-w-sm">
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
        <button type="submit" className="btn btn-quiet shrink-0 px-5">
          Assinar
        </button>
      </div>
      {state ? (
        <p className={`mt-3 text-sm ${state.ok ? "text-stone" : "text-clay"}`}>{state.message}</p>
      ) : null}
    </form>
  );
}
