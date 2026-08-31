import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type ThemeSettings = {
  primary?: string;
  primaryForeground?: string;
  background?: string;
  foreground?: string;
  accent?: string;
  muted?: string;
  radius?: string;
  headingFont?: string;
  bodyFont?: string;
};

export function TenantTheme({ theme, children }: { theme: ThemeSettings | null | undefined; children: ReactNode }) {
  const style = useMemo(() => {
    const t = theme ?? {};
    const vars: Record<string, string> = {};
    if (t.primary) vars["--primary"] = t.primary;
    if (t.primaryForeground) vars["--primary-foreground"] = t.primaryForeground;
    if (t.background) vars["--background"] = t.background;
    if (t.foreground) vars["--foreground"] = t.foreground;
    if (t.accent) vars["--accent"] = t.accent;
    if (t.muted) vars["--muted"] = t.muted;
    if (t.radius) vars["--radius"] = t.radius;
    return vars as React.CSSProperties;
  }, [theme]);

  return (
    <div style={style} className="min-h-screen bg-background text-foreground">
      {children}
    </div>
  );
}

export type CartLine = { productId: string; slug: string; title: string; priceCents: number; quantity: number; image?: string | null };

type CartCtx = {
  lines: CartLine[];
  add: (line: Omit<CartLine, "quantity">, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  total: number;
  count: number;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ tenantSlug, children }: { tenantSlug: string; children: ReactNode }) {
  const key = `lojora:cart:${tenantSlug}`;
  const [lines, setLines] = useState<CartLine[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      setLines(raw ? (JSON.parse(raw) as CartLine[]) : []);
    } catch {
      setLines([]);
    }
  }, [key]);

  const persist = useCallback(
    (next: CartLine[]) => {
      setLines(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* ignore */
      }
    },
    [key],
  );

  const value = useMemo<CartCtx>(() => {
    return {
      lines,
      add: (line, qty = 1) => {
        const existing = lines.find((l) => l.productId === line.productId);
        persist(
          existing
            ? lines.map((l) => (l.productId === line.productId ? { ...l, quantity: l.quantity + qty } : l))
            : [...lines, { ...line, quantity: qty }],
        );
      },
      setQty: (productId, qty) =>
        persist(qty <= 0 ? lines.filter((l) => l.productId !== productId) : lines.map((l) => (l.productId === productId ? { ...l, quantity: qty } : l))),
      remove: (productId) => persist(lines.filter((l) => l.productId !== productId)),
      clear: () => persist([]),
      total: lines.reduce((s, l) => s + l.priceCents * l.quantity, 0),
      count: lines.reduce((s, l) => s + l.quantity, 0),
    };
  }, [lines, persist]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart deve ser usado dentro de CartProvider");
  return ctx;
}

export function money(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
