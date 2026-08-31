-- 1. Vincular tenant Lumen ao owner existente (idempotente)
UPDATE public.tenants
   SET created_by = 'fd207701-ac95-409f-8cc9-591c584c2e26'
 WHERE id = 'a74540c0-ff19-4cf1-90aa-85369f8ddfda' AND created_by IS NULL;

INSERT INTO public.tenant_members (tenant_id, user_id, role)
SELECT 'a74540c0-ff19-4cf1-90aa-85369f8ddfda', 'fd207701-ac95-409f-8cc9-591c584c2e26', 'owner'
WHERE NOT EXISTS (
  SELECT 1 FROM public.tenant_members
  WHERE tenant_id = 'a74540c0-ff19-4cf1-90aa-85369f8ddfda'
    AND user_id = 'fd207701-ac95-409f-8cc9-591c584c2e26'
);

-- 2. Aliases de slug (mantém /loja/lumen-semi-joias funcionando)
CREATE TABLE IF NOT EXISTS public.tenant_slug_aliases (
  slug text PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.tenant_slug_aliases TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tenant_slug_aliases TO authenticated;
GRANT ALL ON public.tenant_slug_aliases TO service_role;

ALTER TABLE public.tenant_slug_aliases ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS aliases_public_read ON public.tenant_slug_aliases;
CREATE POLICY aliases_public_read ON public.tenant_slug_aliases
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS aliases_manage ON public.tenant_slug_aliases;
CREATE POLICY aliases_manage ON public.tenant_slug_aliases
  FOR ALL TO authenticated
  USING (public.can_admin_tenant(tenant_id))
  WITH CHECK (public.can_admin_tenant(tenant_id));

INSERT INTO public.tenant_slug_aliases (slug, tenant_id)
VALUES ('lumen-semi-joias', 'a74540c0-ff19-4cf1-90aa-85369f8ddfda')
ON CONFLICT (slug) DO NOTHING;

-- 3. Estoque visível publicamente (somente produtos ativos de lojas ativas)
GRANT SELECT ON public.inventory TO anon;
DROP POLICY IF EXISTS inventory_public_read ON public.inventory;
CREATE POLICY inventory_public_read ON public.inventory
  FOR SELECT TO anon, authenticated
  USING (EXISTS (
    SELECT 1 FROM public.products p
    JOIN public.tenants t ON t.id = p.tenant_id
    WHERE p.id = inventory.product_id AND p.is_active AND t.status = 'active'
  ));

-- 4. Migrar "Joias da Ana" para o esquema canônico (idempotente, sem apagar o legado)
DO $$
DECLARE
  _tid uuid;
  _loja uuid := '8b9b6f08-783d-4c5f-9b03-73c4b1efa161';
  _owner uuid := 'fd207701-ac95-409f-8cc9-591c584c2e26';
  _p record;
  _slug text;
BEGIN
  SELECT id INTO _tid FROM public.tenants WHERE slug = 'joias-da-ana';

  IF _tid IS NULL THEN
    INSERT INTO public.tenants (slug, name, status, created_by)
    VALUES ('joias-da-ana', 'Joias da Ana', 'active', _owner)
    RETURNING id INTO _tid;
  ELSE
    UPDATE public.tenants SET created_by = _owner WHERE id = _tid AND created_by IS NULL;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.tenant_members WHERE tenant_id = _tid AND user_id = _owner) THEN
    INSERT INTO public.tenant_members (tenant_id, user_id, role) VALUES (_tid, _owner, 'owner');
  END IF;

  INSERT INTO public.tenant_settings (tenant_id) VALUES (_tid) ON CONFLICT DO NOTHING;

  INSERT INTO public.tenant_slug_aliases (slug, tenant_id) VALUES ('joias-da-ana', _tid)
  ON CONFLICT (slug) DO NOTHING;

  -- Seções estruturais vazias (sem textos fictícios); o template usa seus próprios padrões
  INSERT INTO public.tenant_sections (tenant_id, kind, position, enabled, data)
  SELECT _tid, k.kind, k.pos, k.enabled, '{}'::jsonb
  FROM (VALUES
    ('announcement',1,false), ('hero',2,false), ('categories',3,true), ('new',4,true),
    ('featured',5,true), ('editorial',6,false), ('bestsellers',7,true), ('inspiration',8,false),
    ('benefits',9,false), ('newsletter',10,false)
  ) AS k(kind, pos, enabled)
  WHERE NOT EXISTS (
    SELECT 1 FROM public.tenant_sections s WHERE s.tenant_id = _tid AND s.kind = k.kind
  );

  -- Copiar os 3 produtos reais do esquema legado, preservando o id
  FOR _p IN SELECT * FROM public.produtos WHERE loja_id = _loja LOOP
    IF NOT EXISTS (SELECT 1 FROM public.products WHERE id = _p.id) THEN
      _slug := trim(both '-' from lower(regexp_replace(
        translate(_p.titulo,
          'áàâãäéèêëíìîïóòôõöúùûüçÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇ',
          'aaaaaeeeeiiiiooooouuuucAAAAAEEEEIIIIOOOOOUUUUC'),
        '[^a-zA-Z0-9]+', '-', 'g')));
      IF _slug IS NULL OR length(_slug) < 1 THEN _slug := replace(_p.id::text, '-', ''); END IF;
      IF EXISTS (SELECT 1 FROM public.products WHERE tenant_id = _tid AND slug = _slug) THEN
        _slug := _slug || '-' || left(replace(_p.id::text, '-', ''), 6);
      END IF;

      INSERT INTO public.products (
        id, tenant_id, slug, title, description, price_cents, compare_at_cents,
        image_url, is_active, is_featured, position
      ) VALUES (
        _p.id, _tid, _slug, _p.titulo, _p.descricao, _p.preco_centavos, _p.preco_antigo_centavos,
        _p.imagem_url, _p.ativo, false, _p.posicao
      );

      IF _p.imagem_url IS NOT NULL THEN
        INSERT INTO public.product_images (tenant_id, product_id, url, position)
        VALUES (_tid, _p.id, _p.imagem_url, 1);
      END IF;

      INSERT INTO public.inventory (tenant_id, product_id, quantity, track)
      VALUES (_tid, _p.id, COALESCE(_p.estoque, 0), COALESCE(_p.controlar_estoque, false));
    END IF;
  END LOOP;
END $$;

-- 5. Novos tenants sempre com created_by + membro owner
CREATE OR REPLACE FUNCTION public.create_tenant_with_owner(_name text, _slug text, _plan_code text DEFAULT 'starter'::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE _uid uuid := auth.uid(); _tid uuid; _plan uuid; _s text;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  _s := lower(regexp_replace(coalesce(_slug,''), '[^a-zA-Z0-9-]+', '-', 'g'));
  _s := trim(both '-' from _s);
  IF length(_s) < 3 THEN RAISE EXCEPTION 'slug inválido'; END IF;
  IF EXISTS (SELECT 1 FROM public.tenants WHERE slug = _s)
     OR EXISTS (SELECT 1 FROM public.tenant_slug_aliases WHERE slug = _s) THEN
    RAISE EXCEPTION 'slug já em uso';
  END IF;
  SELECT id INTO _plan FROM public.plans WHERE code = coalesce(_plan_code,'starter');
  INSERT INTO public.tenants (slug, name, status, plan_id, created_by)
  VALUES (_s, _name, 'active', _plan, _uid) RETURNING id INTO _tid;
  INSERT INTO public.tenant_members (tenant_id, user_id, role) VALUES (_tid, _uid, 'owner');
  INSERT INTO public.tenant_settings (tenant_id) VALUES (_tid) ON CONFLICT DO NOTHING;
  INSERT INTO public.tenant_slug_aliases (slug, tenant_id) VALUES (_s, _tid) ON CONFLICT (slug) DO NOTHING;
  IF _plan IS NOT NULL THEN
    INSERT INTO public.tenant_subscriptions (tenant_id, plan_id, status) VALUES (_tid, _plan, 'active') ON CONFLICT DO NOTHING;
  END IF;
  INSERT INTO public.audit_logs (tenant_id, actor_id, action, entity) VALUES (_tid, _uid, 'tenant.created', 'tenant');
  RETURN _tid;
END; $function$;