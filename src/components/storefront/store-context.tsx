import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { StorefrontData } from "./types";

type StoreUI = {
  store: StorefrontData;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  searchOpen: boolean;
  toggleSearch: () => void;
  closeSearch: () => void;
};

const Ctx = createContext<StoreUI | null>(null);

export function StoreUIProvider({ store, children }: { store: StorefrontData; children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const value = useMemo<StoreUI>(
    () => ({
      store,
      cartOpen,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      searchOpen,
      toggleSearch: () => setSearchOpen((v) => !v),
      closeSearch: () => setSearchOpen(false),
    }),
    [store, cartOpen, searchOpen],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore deve ser usado dentro de StoreUIProvider");
  return ctx;
}
