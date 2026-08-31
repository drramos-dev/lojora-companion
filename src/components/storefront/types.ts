export type StoreTenant = {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  logo_url?: string | null;
  favicon_url?: string | null;
};

export type StoreCategory = {
  id: string;
  slug: string;
  name: string;
  image_url?: string | null;
};

export type StoreCollection = { id: string; slug: string; name: string };

export type StoreProduct = {
  id: string;
  slug: string;
  title: string;
  price_cents: number;
  compare_at_cents?: number | null;
  image_url?: string | null;
  is_featured?: boolean | null;
  category_id?: string | null;
  collection_id?: string | null;
  created_at?: string | null;
};

export type StoreSection = {
  id: string;
  kind: string;
  position: number;
  data: Record<string, unknown>;
};

export type StoreSettings = {
  theme?: Record<string, unknown> | null;
  contact?: Record<string, unknown> | null;
  social?: Record<string, unknown> | null;
  menus?: Record<string, unknown> | null;
  footer?: Record<string, unknown> | null;
} | null;

export type StorefrontData = {
  tenant: StoreTenant;
  settings: StoreSettings;
  sections: StoreSection[];
  categories: StoreCategory[];
  collections: StoreCollection[];
  products: StoreProduct[];
};

export type CtaData = { label?: string; href?: string } | undefined;
