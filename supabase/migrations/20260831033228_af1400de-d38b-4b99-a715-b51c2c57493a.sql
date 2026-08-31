DO $$
DECLARE t uuid := 'a74540c0-ff19-4cf1-90aa-85369f8ddfda';
  base text := '/api/public/media/tenants/a74540c0-ff19-4cf1-90aa-85369f8ddfda/generated/prod-';
  s text;
  slugs text[] := ARRAY['anel-solitario-lumen','anel-aparador-fino','colar-ponto-de-luz','colar-corrente-veneziana','brinco-argola-media','brinco-gota-cristal','pulseira-elos-classica','bracelete-fio-regulavel','kit-presente-essencial','anel-texturizado'];
BEGIN
  FOREACH s IN ARRAY slugs LOOP
    UPDATE public.products SET image_url = base || s || '.jpg', updated_at = now()
    WHERE tenant_id = t AND slug = s;

    INSERT INTO public.tenant_media (tenant_id, path, kind, alt, size_bytes, is_public)
    SELECT t, 'tenants/a74540c0-ff19-4cf1-90aa-85369f8ddfda/generated/prod-' || s || '.jpg', 'image', s, 0, true
    WHERE NOT EXISTS (
      SELECT 1 FROM public.tenant_media m
      WHERE m.tenant_id = t AND m.path = 'tenants/a74540c0-ff19-4cf1-90aa-85369f8ddfda/generated/prod-' || s || '.jpg'
    );

    INSERT INTO public.product_images (tenant_id, product_id, url, alt, position)
    SELECT t, p.id, base || s || '.jpg', p.title, 1
    FROM public.products p
    WHERE p.tenant_id = t AND p.slug = s
      AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
  END LOOP;
END $$;