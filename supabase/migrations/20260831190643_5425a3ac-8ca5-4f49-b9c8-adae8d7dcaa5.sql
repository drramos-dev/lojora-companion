ALTER TABLE public.produtos
  ADD COLUMN IF NOT EXISTS estoque integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS controlar_estoque boolean NOT NULL DEFAULT false;