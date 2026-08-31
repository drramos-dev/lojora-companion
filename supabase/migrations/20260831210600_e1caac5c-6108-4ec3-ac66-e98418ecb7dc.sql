ALTER TABLE public.lojas ADD COLUMN IF NOT EXISTS aviso_carrinho text;
UPDATE public.lojas SET aviso_carrinho = NULL WHERE aviso_carrinho IS NOT NULL;