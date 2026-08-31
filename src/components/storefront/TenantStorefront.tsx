import type { ReactNode } from "react";
import { CartProvider, TenantTheme, type ThemeSettings } from "@/lib/store-ui";
import { StoreUIProvider } from "./store-context";
import { AnnouncementBar } from "./AnnouncementBar";
import { StoreHeader } from "./StoreHeader";
import { StoreFooter } from "./StoreFooter";
import { CartDrawer } from "./CartDrawer";
import { MobileBottomNavigation } from "./MobileBottomNavigation";
import type { StorefrontData } from "./types";

export function TenantStorefront({ store, children }: { store: StorefrontData; children: ReactNode }) {
  const { tenant, settings, sections, categories } = store;
  const announcement = sections.find((s) => s.kind === "announcement");
  const menu = (settings?.menus?.["main"] as { label: string; href?: string; categorySlug?: string }[] | undefined) ?? undefined;

  return (
    <TenantTheme theme={(settings?.theme ?? null) as ThemeSettings | null}>
      <CartProvider tenantSlug={tenant.slug}>
        <StoreUIProvider store={store}>
          <div className="flex min-h-screen flex-col font-body">
            <AnnouncementBar text={(announcement?.data?.["text"] as string | undefined) ?? null} />
            <StoreHeader tenant={tenant} categories={categories} menu={menu} />
            <main className="flex-1 pb-16 md:pb-0">{children}</main>
            <StoreFooter
              tenant={tenant}
              categories={categories}
              footer={settings?.footer ?? null}
              social={settings?.social ?? null}
            />
            <MobileBottomNavigation tenantSlug={tenant.slug} />
            <CartDrawer tenantSlug={tenant.slug} brand={tenant.name} />
          </div>
        </StoreUIProvider>
      </CartProvider>
    </TenantTheme>
  );
}
