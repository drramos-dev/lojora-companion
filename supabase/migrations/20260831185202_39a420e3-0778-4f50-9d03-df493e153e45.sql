CREATE TABLE public.lojas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,40}$'),
  nome text NOT NULL,
  logo_url text,
  cor_principal text NOT NULL DEFAULT '#000000',
  whatsapp text,
  instagram text,
  facebook text,
  anuncio_topo text,
  hero_titulo text,
  hero_subtitulo text,
  rodape_texto text,
  publicada boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.produtos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  loja_id uuid NOT NULL REFERENCES public.lojas(id) ON DELETE CASCADE,
  titulo text NOT NULL,
  descricao text,
  preco_centavos integer NOT NULL DEFAULT 0,
  preco_antigo_centavos integer,
  imagem_url text,
  posicao integer NOT NULL DEFAULT 0,
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX produtos_loja_idx ON public.produtos(loja_id, posicao);

CREATE TABLE public.banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  loja_id uuid NOT NULL REFERENCES public.lojas(id) ON DELETE CASCADE,
  imagem_url text NOT NULL,
  link text,
  posicao integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX banners_loja_idx ON public.banners(loja_id, posicao);

GRANT SELECT ON public.lojas TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lojas TO authenticated;
GRANT ALL ON public.lojas TO service_role;

GRANT SELECT ON public.produtos TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.produtos TO authenticated;
GRANT ALL ON public.produtos TO service_role;

GRANT SELECT ON public.banners TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.banners TO authenticated;
GRANT ALL ON public.banners TO service_role;

ALTER TABLE public.lojas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "lojas publicas visiveis" ON public.lojas FOR SELECT TO anon, authenticated USING (publicada = true);
CREATE POLICY "dono le sua loja" ON public.lojas FOR SELECT TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "dono cria loja" ON public.lojas FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "dono edita loja" ON public.lojas FOR UPDATE TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "dono apaga loja" ON public.lojas FOR DELETE TO authenticated USING (auth.uid() = owner_id);

CREATE POLICY "produtos publicos" ON public.produtos FOR SELECT TO anon, authenticated
  USING (ativo = true AND EXISTS (SELECT 1 FROM public.lojas l WHERE l.id = loja_id AND l.publicada));
CREATE POLICY "dono le produtos" ON public.produtos FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.lojas l WHERE l.id = loja_id AND l.owner_id = auth.uid()));
CREATE POLICY "dono gerencia produtos" ON public.produtos FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.lojas l WHERE l.id = loja_id AND l.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.lojas l WHERE l.id = loja_id AND l.owner_id = auth.uid()));

CREATE POLICY "banners publicos" ON public.banners FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.lojas l WHERE l.id = loja_id AND l.publicada));
CREATE POLICY "dono gerencia banners" ON public.banners FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.lojas l WHERE l.id = loja_id AND l.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.lojas l WHERE l.id = loja_id AND l.owner_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER lojas_updated BEFORE UPDATE ON public.lojas FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER produtos_updated BEFORE UPDATE ON public.produtos FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE POLICY "dono le assets" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'loja-assets' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "dono envia assets" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'loja-assets' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "dono atualiza assets" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'loja-assets' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "dono apaga assets" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'loja-assets' AND (storage.foldername(name))[1] = auth.uid()::text);