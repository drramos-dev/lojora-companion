CREATE OR REPLACE FUNCTION public.criar_pedido_atomico(_tenant_id uuid, _itens jsonb, _forma_pagamento text, _cliente_nome text DEFAULT NULL::text, _cliente_telefone text DEFAULT NULL::text, _cliente_email text DEFAULT NULL::text, _observacao text DEFAULT NULL::text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  _item jsonb; _pid uuid; _vid uuid; _qtd int; _prod record; _var record; _inv record;
  _final int; _preco int; _titulo text; _total int := 0; _order_id uuid; _numero text;
  _itens_ok jsonb := '[]'::jsonb; _nvar int;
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
    _vid := nullif(_item->>'variante_id','')::uuid;
    _qtd := greatest(1, coalesce((_item->>'quantidade')::int, 1));

    SELECT id, title, price_cents, is_active INTO _prod
    FROM public.products WHERE id = _pid AND tenant_id = _tenant_id;
    CONTINUE WHEN _prod IS NULL OR NOT _prod.is_active;

    _var := NULL;
    IF _vid IS NOT NULL THEN
      SELECT id, title, price_cents INTO _var FROM public.product_variants
      WHERE id = _vid AND product_id = _pid AND tenant_id = _tenant_id;
      IF _var.id IS NULL THEN RAISE EXCEPTION 'opção inválida'; END IF;
    ELSE
      SELECT count(*) INTO _nvar FROM public.product_variants WHERE product_id = _pid AND tenant_id = _tenant_id;
      IF _nvar > 0 THEN RAISE EXCEPTION 'opção obrigatória'; END IF;
    END IF;

    _inv := NULL;
    IF _var.id IS NOT NULL THEN
      SELECT id, quantity, track INTO _inv FROM public.inventory
      WHERE product_id = _pid AND variant_id = _var.id AND tenant_id = _tenant_id FOR UPDATE;
    END IF;
    IF _inv.id IS NULL THEN
      SELECT id, quantity, track INTO _inv FROM public.inventory
      WHERE product_id = _pid AND variant_id IS NULL AND tenant_id = _tenant_id FOR UPDATE;
    END IF;

    _final := _qtd;
    IF _inv.id IS NOT NULL AND _inv.track THEN
      _final := least(_qtd, greatest(0, _inv.quantity));
      CONTINUE WHEN _final < 1;
      UPDATE public.inventory SET quantity = quantity - _final, updated_at = now() WHERE id = _inv.id;
    END IF;

    _preco := coalesce(_var.price_cents, _prod.price_cents);
    _titulo := _prod.title || CASE WHEN _var.id IS NOT NULL THEN ' — ' || _var.title ELSE '' END;

    INSERT INTO public.order_items (tenant_id, order_id, product_id, variant_id, title, quantity, unit_price_cents)
    VALUES (_tenant_id, _order_id, _prod.id, _var.id, _titulo, _final, _preco);

    _total := _total + (_final * _preco);
    _itens_ok := _itens_ok || jsonb_build_object('id', _prod.id, 'variante_id', _var.id, 'variante', _var.title,
                   'title', _titulo, 'quantity', _final, 'unit_price_cents', _preco);
  END LOOP;

  IF jsonb_array_length(_itens_ok) = 0 THEN RAISE EXCEPTION 'nenhum item disponível'; END IF;
  UPDATE public.orders SET total_cents = _total WHERE id = _order_id;
  RETURN jsonb_build_object('id', _order_id, 'number', _numero, 'total_cents', _total, 'itens', _itens_ok);
END;
$function$;