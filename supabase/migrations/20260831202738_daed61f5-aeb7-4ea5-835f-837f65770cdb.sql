CREATE TABLE public.pedidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  loja_id uuid NOT NULL REFERENCES public.lojas(id) ON DELETE CASCADE,
  numero text NOT NULL,
  status text NOT NULL DEFAULT 'pendente',
  total_centavos integer NOT NULL DEFAULT 0,
  forma_pagamento text NOT NULL DEFAULT 'whatsapp',
  cliente_nome text,
  cliente_telefone text,
  observacao text,
  itens jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX pedidos_loja_id_idx ON public.pedidos(loja_id, created_at DESC);

GRANT SELECT, UPDATE, DELETE ON public.pedidos TO authenticated;
GRANT ALL ON public.pedidos TO service_role;

ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Dono da loja ve seus pedidos"
ON public.pedidos FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.lojas l WHERE l.id = pedidos.loja_id AND l.owner_id = auth.uid()));

CREATE POLICY "Dono da loja atualiza seus pedidos"
ON public.pedidos FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM public.lojas l WHERE l.id = pedidos.loja_id AND l.owner_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.lojas l WHERE l.id = pedidos.loja_id AND l.owner_id = auth.uid()));

CREATE POLICY "Dono da loja apaga seus pedidos"
ON public.pedidos FOR DELETE TO authenticated
USING (EXISTS (SELECT 1 FROM public.lojas l WHERE l.id = pedidos.loja_id AND l.owner_id = auth.uid()));

CREATE TRIGGER pedidos_updated BEFORE UPDATE ON public.pedidos
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();