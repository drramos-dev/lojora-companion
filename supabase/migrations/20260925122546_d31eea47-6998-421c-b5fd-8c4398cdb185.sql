CREATE OR REPLACE FUNCTION public.criar_pedido_atomico(_tenant_id uuid, _itens jsonb, _forma_pagamento text, _cliente_nome text DEFAULT NULL::text, _cliente_telefone text DEFAULT NULL::text, _cliente_email text DEFAULT NULL::text, _observacao text DEFAULT NULL::text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  _item jsonb; _pid uuid; _vid uuid; _qtd int;
  _p_id uuid; _p_title text; _p_price int; _p_active boolean;
  _v_id uuid; _v_title text; _v_price int;
  _i_id uuid; _i_qty int; _i_track boolean;
  _final int; _preco int; _titulo text; _total int := 0; _order_id uuid; _numero text;
  _itens_ok jsonb := '[]'::jsonb; _nvar int;
BEGIN
  IF _tenant_id IS NULL OR jsonb_array_length(coalesce(_itens,'[]'::jsonb)) = 0 THEN
    RAISE EXCEPTION 'pedido inválido';
  END IF;
  _numero := '#' || right(extract(epoch from clock_timestamp())::bigint::text, 8) || lpad((floor(random()*100))::int::text, 2, '0');
  INSERT INTO public.orders (tenant_id, number, status, total_cents, contact_email, shipping)
  VALUES (_tenant_id, _numero, 'pendente', 0, _cliente_email,
          jsonb_build_object('nome', _cliente_nome, 'telefone', _cliente_telefone,
                             'observacao', _observacao, 'forma_pagamento', _forma_pagamento))
  RETURNING id INTO _order_id;

  FOR _item IN SELECT * FROM jsonb_array_elements(_itens) LOOP
    _pid := (_item->>'id')::uuid;
    _vid := nullif(_item->>'variante_id','')::uuid;
    _qtd := greatest(1, coalesce((_item->>'quantidade')::int, 1));
    _p_id := NULL; _v_id := NULL; _v_title := NULL; _v_price := NULL; _i_id := NULL;

    SELECT id, title, price_cents, is_active INTO _p_id, _p_title, _p_price, _p_active
    FROM public.products WHERE id = _pid AND tenant_id = _tenant_id;
    CONTINUE WHEN _p_id IS NULL OR NOT _p_active;

    IF _vid IS NOT NULL THEN
      SELECT id, title, price_cents INTO _v_id, _v_title, _v_price FROM public.product_variants
      WHERE id = _vid AND product_id = _pid AND tenant_id = _tenant_id;
      IF _v_id IS NULL THEN RAISE EXCEPTION 'opção inválida'; END IF;
    ELSE
      SELECT count(*) INTO _nvar FROM public.product_variants WHERE product_id = _pid AND tenant_id = _tenant_id;
      IF _nvar > 0 THEN RAISE EXCEPTION 'opção obrigatória'; END IF;
    END IF;

    IF _v_id IS NOT NULL THEN
      SELECT id, quantity, track INTO _i_id, _i_qty, _i_track FROM public.inventory
      WHERE product_id = _pid AND variant_id = _v_id AND tenant_id = _tenant_id LIMIT 1 FOR UPDATE;
    END IF;
    IF _i_id IS NULL THEN
      SELECT id, quantity, track INTO _i_id, _i_qty, _i_track FROM public.inventory
      WHERE product_id = _pid AND variant_id IS NULL AND tenant_id = _tenant_id LIMIT 1 FOR UPDATE;
    END IF;

    _final := _qtd;
    IF _i_id IS NOT NULL AND _i_track THEN
      _final := least(_qtd, greatest(0, _i_qty));
      CONTINUE WHEN _final < 1;
      UPDATE public.inventory SET quantity = quantity - _final, updated_at = now() WHERE id = _i_id;
    END IF;

    _preco := coalesce(_v_price, _p_price);
    _titulo := _p_title || CASE WHEN _v_id IS NOT NULL THEN ' — ' || _v_title ELSE '' END;

    INSERT INTO public.order_items (tenant_id, order_id, product_id, variant_id, title, quantity, unit_price_cents)
    VALUES (_tenant_id, _order_id, _p_id, _v_id, _titulo, _final, _preco);

    _total := _total + (_final * _preco);
    _itens_ok := _itens_ok || jsonb_build_object('id', _p_id, 'variante_id', _v_id, 'variante', _v_title,
                   'title', _titulo, 'quantity', _final, 'unit_price_cents', _preco);
  END LOOP;

  IF jsonb_array_length(_itens_ok) = 0 THEN RAISE EXCEPTION 'nenhum item disponível'; END IF;
  UPDATE public.orders SET total_cents = _total WHERE id = _order_id;
  RETURN jsonb_build_object('id', _order_id, 'number', _numero, 'total_cents', _total, 'itens', _itens_ok);
END;
$function$;