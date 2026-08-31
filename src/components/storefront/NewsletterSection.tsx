import { useState } from "react";

export function NewsletterSection({ title, subtitle }: { title: string; subtitle?: string }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
      <h2 className="font-heading text-xl font-semibold uppercase tracking-[0.22em] sm:text-2xl">{title}</h2>
      {subtitle ? <p className="mx-auto mt-3 max-w-md text-sm text-foreground/55">{subtitle}</p> : null}
      {done ? (
        <p className="mt-8 text-sm text-foreground/70">Obrigado! Em breve você recebe nossas novidades.</p>
      ) : (
        <form
          className="mx-auto mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (email.includes("@")) setDone(true);
          }}
        >
          <label className="sr-only" htmlFor="newsletter-email">
            E-mail
          </label>
          <input
            id="newsletter-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            className="h-12 flex-1 border border-foreground/15 bg-transparent px-4 text-sm outline-none transition-colors focus:border-foreground"
          />
          <button
            type="submit"
            className="h-12 bg-foreground px-8 text-[11px] font-semibold uppercase tracking-[0.22em] text-background transition-opacity hover:opacity-85"
          >
            Inscrever
          </button>
        </form>
      )}
    </section>
  );
}
