CREATE OR REPLACE FUNCTION public.criar_pedido_atomico(
  _tenant_id uuid,
  _itens jsonb,
  _forma_pagamento text,
  _cliente_nome text DEFAULT NULL,
  _cliente_telefone text DEFAULT NULL,
  _cliente_email text DEFAULT NULL,
  _observacao text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _item jsonb;
  _pid uuid;
  _qtd int;
  _prod record;
  _inv record;
  _final int;
  _total int := 0;
  _order_id uuid;
  _numero text;
  _itens_ok jsonb := '[]'::jsonb;
BEGIN
  IF _tenant_id IS NULL OR jsonb_array_length(coalesce(_itens,'[]'::jsonb)) = 0 THEN
    RAISE EXCEPTION 'pedido inválido';
  END IF;

  _numero := '#' || right(extract(epoch from clock_timestamp())::bigint::text, 8);

  INSERT INTO public.orders (tenant_id, number, status, total_cents, contact_email, shipping)
  VALUES (_tenant_id, _numero, 'pendente', 0, _cliente_email,
          jsonb_build_object('nome', _cliente_nome, 'telefone', _cliente_telefone,
                             'observacao', _observacao, 'forma_pagamento', _forma_pagamento))
  RETURNING id INTO _order_id;

  FOR _item IN SELECT * FROM jsonb_array_elements(_itens) LOOP
    _pid := (_item->>'id')::uuid;
    _qtd := greatest(1, coalesce((_item->>'quantidade')::int, 1));

    SELECT id, title, price_cents, is_active INTO _prod
    FROM public.products
    WHERE id = _pid AND tenant_id = _tenant_id;
    CONTINUE WHEN _prod IS NULL OR NOT _prod.is_active;

    SELECT id, quantity, track INTO _inv
    FROM public.inventory
    WHERE product_id = _pid AND tenant_id = _tenant_id
    FOR UPDATE;

    _final := _qtd;
    IF _inv.id IS NOT NULL AND _inv.track THEN
      _final := least(_qtd, greatest(0, _inv.quantity));
      CONTINUE WHEN _final < 1;
      UPDATE public.inventory SET quantity = quantity - _final, updated_at = now() WHERE id = _inv.id;
    END IF;

    INSERT INTO public.order_items (tenant_id, order_id, product_id, title, quantity, unit_price_cents)
    VALUES (_tenant_id, _order_id, _prod.id, _prod.title, _final, _prod.price_cents);

    _total := _total + (_final * _prod.price_cents);
    _itens_ok := _itens_ok || jsonb_build_object('id', _prod.id, 'title', _prod.title,
                                                 'quantity', _final, 'unit_price_cents', _prod.price_cents);
  END LOOP;

  IF jsonb_array_length(_itens_ok) = 0 THEN
    RAISE EXCEPTION 'nenhum item disponível';
  END IF;

  UPDATE public.orders SET total_cents = _total WHERE id = _order_id;

  RETURN jsonb_build_object('id', _order_id, 'number', _numero, 'total_cents', _total, 'itens', _itens_ok);
END;
$$;

REVOKE ALL ON FUNCTION public.criar_pedido_atomico(uuid, jsonb, text, text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.criar_pedido_atomico(uuid, jsonb, text, text, text, text, text) TO service_role;