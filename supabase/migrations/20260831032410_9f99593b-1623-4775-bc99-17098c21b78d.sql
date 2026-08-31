do $$
declare t uuid := 'a74540c0-ff19-4cf1-90aa-85369f8ddfda';
begin
  insert into public.tenant_media (tenant_id, path, kind, alt, size_bytes, is_public) values
    (t,'tenants/'||t||'/generated/hero.webp','generated:hero','Colar e anel de prata sobre seda branca',44400,true),
    (t,'tenants/'||t||'/generated/editorial.webp','generated:editorial','Corrente de prata sobre pedra clara',88040,true),
    (t,'tenants/'||t||'/generated/cat-aneis.webp','generated:category','Anéis de prata sobre fundo branco',7868,true),
    (t,'tenants/'||t||'/generated/cat-colares.webp','generated:category','Colar de prata com pingente delicado',9996,true),
    (t,'tenants/'||t||'/generated/cat-brincos.webp','generated:category','Par de argolas de prata',7880,true),
    (t,'tenants/'||t||'/generated/cat-pulseiras.webp','generated:category','Pulseira de elos de prata',13024,true),
    (t,'tenants/'||t||'/generated/cat-braceletes.webp','generated:category','Bracelete de prata polido',4800,true),
    (t,'tenants/'||t||'/generated/cat-presentes.webp','generated:category','Caixa de presente branca com laço preto e anel de prata',9292,true),
    (t,'tenants/'||t||'/generated/inspire-1.webp','generated:inspiration','Joias de prata sobre tecido branco',56212,true),
    (t,'tenants/'||t||'/generated/inspire-2.webp','generated:inspiration','Colar de prata sobre peça escultural clara',19706,true),
    (t,'tenants/'||t||'/generated/inspire-3.webp','generated:inspiration','Anéis finos de prata empilhados',35250,true)
  on conflict do nothing;

  update public.categories c set image_url = '/api/public/media/tenants/'||t||'/generated/cat-'||c.slug||'.webp'
    where c.tenant_id = t and c.slug in ('aneis','colares','brincos','pulseiras','braceletes','presentes');

  delete from public.tenant_sections where tenant_id = t;
  insert into public.tenant_sections (tenant_id, kind, position, enabled, data) values
    (t,'announcement',1,true,'{"text":"Frete grátis acima de R$ 299 · Garantia vitalícia em prata 925","href":null}'::jsonb),
    (t,'hero',2,true,('{"title":"Brilho que combina com você","subtitle":"Peças autorais em prata 925, pensadas para o uso diário.","cta":{"label":"Ver coleção","href":"categoria/aneis"},"image":"/api/public/media/tenants/'||t||'/generated/hero.webp","imageAlt":"Colar e anel de prata sobre seda branca"}')::jsonb),
    (t,'categories',3,true,'{"title":"Compre por categoria","subtitle":"Escolha o seu tipo de joia"}'::jsonb),
    (t,'new',4,true,'{"title":"Lançamentos","subtitle":"Recém-chegados ao ateliê"}'::jsonb),
    (t,'featured',5,true,'{"title":"Destaques","subtitle":"Seleção da curadoria Lumen"}'::jsonb),
    (t,'editorial',6,true,('{"title":"Prata que atravessa estações","subtitle":"Design limpo, acabamento artesanal e brilho que permanece.","cta":{"label":"Explorar","href":"categoria/colares"},"image":"/api/public/media/tenants/'||t||'/generated/editorial.webp","imageAlt":"Corrente de prata sobre pedra clara"}')::jsonb),
    (t,'bestsellers',7,true,'{"title":"Mais vendidos","subtitle":"As favoritas da casa"}'::jsonb),
    (t,'inspiration',8,true,('{"title":"Inspire-se","subtitle":"Combinações que valorizam o essencial","images":[{"url":"/api/public/media/tenants/'||t||'/generated/inspire-1.webp","alt":"Joias de prata sobre tecido branco"},{"url":"/api/public/media/tenants/'||t||'/generated/inspire-2.webp","alt":"Colar de prata sobre peça escultural clara"},{"url":"/api/public/media/tenants/'||t||'/generated/inspire-3.webp","alt":"Anéis finos de prata empilhados"}]}')::jsonb),
    (t,'benefits',9,true,'{"items":[{"title":"Prata 925 certificada","text":"Matéria-prima rastreada e garantia vitalícia."},{"title":"Entrega para todo o Brasil","text":"Envio em até 48h úteis com rastreio."},{"title":"Troca em 30 dias","text":"Sem burocracia, direto pelo atendimento."},{"title":"Embalagem presente","text":"Caixa exclusiva em todos os pedidos."}]}'::jsonb),
    (t,'newsletter',10,true,'{"title":"Receba novidades da Lumen","subtitle":"Lançamentos e condições exclusivas no seu e-mail."}'::jsonb);

  update public.tenant_settings set
    footer = '{"about":"Joias autorais em prata 925 para o dia a dia.","columns":[{"title":"Institucional","links":[{"label":"Sobre a Lumen","href":""},{"label":"Trocas e devoluções","href":""},{"label":"Política de privacidade","href":""}]},{"title":"Ajuda","links":[{"label":"Rastrear pedido","href":""},{"label":"Guia de tamanhos","href":""},{"label":"Fale conosco","href":""}]}],"note":"Prata 925 · Garantia vitalícia"}'::jsonb
  where tenant_id = t;
end $$;