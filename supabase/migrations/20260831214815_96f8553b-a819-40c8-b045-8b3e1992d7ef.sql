DO $$
DECLARE tbl record;
BEGIN
  FOR tbl IN SELECT c.relname AS t FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
             WHERE c.relkind='r' AND n.nspname='public'
  LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', tbl.t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', tbl.t);
  END LOOP;
END $$;

GRANT SELECT ON public.tenants TO anon;
GRANT SELECT ON public.tenant_settings TO anon;
GRANT SELECT ON public.tenant_sections TO anon;
GRANT SELECT ON public.tenant_slug_aliases TO anon;
GRANT SELECT ON public.tenant_domains TO anon;
GRANT SELECT ON public.tenant_media TO anon;
GRANT SELECT ON public.products TO anon;
GRANT SELECT ON public.product_images TO anon;
GRANT SELECT ON public.product_variants TO anon;
GRANT SELECT ON public.inventory TO anon;
GRANT SELECT ON public.categories TO anon;
GRANT SELECT ON public.collections TO anon;
GRANT SELECT ON public.coupons TO anon;
GRANT SELECT ON public.plans TO anon;
GRANT SELECT ON public.lojas TO anon;
GRANT SELECT ON public.produtos TO anon;
GRANT SELECT ON public.banners TO anon;