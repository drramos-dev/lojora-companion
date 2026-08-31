
INSERT INTO public.tenants (slug, name, status, plan_id, description)
SELECT 'lumen', 'Lumen', 'active', p.id, 'Joias e acessórios com design autoral.'
FROM public.plans p WHERE p.code = 'pro'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.tenant_subscriptions (tenant_id, plan_id, status)
SELECT t.id, t.plan_id, 'active' FROM public.tenants t WHERE t.slug = 'lumen'
ON CONFLICT (tenant_id) DO NOTHING;

INSERT INTO public.tenant_settings (tenant_id, theme, contact, social, menus, footer)
SELECT t.id,
 '{"primary":"38 38 38","secondary":"210 30 55","background":"0 0 100","foreground":"0 0 10","accent":"38 45 55","headingFont":"Montserrat","bodyFont":"Questrial","radius":"0.5rem","buttonStyle":"solid"}'::jsonb,
 '{"email":"contato@lumen.store","phone":"","whatsapp":""}'::jsonb,
 '{"instagram":"","tiktok":"","youtube":""}'::jsonb,
 '{"main":[{"label":"Início","href":"/"},{"label":"Novidades","href":"/colecao/novidades"},{"label":"Categorias","href":"/categorias"}]}'::jsonb,
 '{"text":"Lumen — joias com design autoral.","columns":[]}'::jsonb
FROM public.tenants t WHERE t.slug = 'lumen'
ON CONFLICT (tenant_id) DO NOTHING;

WITH t AS (SELECT id FROM public.tenants WHERE slug = 'lumen')
INSERT INTO public.categories (tenant_id, slug, name, position, description)
SELECT t.id, v.slug, v.name, v.pos, v.descr FROM t, (VALUES
  ('aneis','Anéis',1,'Anéis de design autoral.'),
  ('colares','Colares',2,'Colares delicados e marcantes.'),
  ('brincos','Brincos',3,'Brincos para todos os dias.'),
  ('pulseiras','Pulseiras',4,'Pulseiras e braceletes.'),
  ('braceletes','Braceletes',5,'Braceletes ajustáveis.'),
  ('presentes','Presentes',6,'Seleção especial para presentear.')
) AS v(slug,name,pos,descr)
ON CONFLICT (tenant_id, slug) DO NOTHING;

WITH t AS (SELECT id FROM public.tenants WHERE slug = 'lumen')
INSERT INTO public.collections (tenant_id, slug, name, position, description)
SELECT t.id, v.slug, v.name, v.pos, v.descr FROM t, (VALUES
  ('novidades','Novidades',1,'Lançamentos da temporada.'),
  ('mais-vendidos','Mais vendidos',2,'Os favoritos da Lumen.')
) AS v(slug,name,pos,descr)
ON CONFLICT (tenant_id, slug) DO NOTHING;

WITH t AS (SELECT id FROM public.tenants WHERE slug='lumen')
INSERT INTO public.products (tenant_id, slug, title, description, sku, price_cents, compare_at_cents, category_id, collection_id, is_featured, position)
SELECT t.id, v.slug, v.title, v.descr, v.sku, v.price, v.compare,
  (SELECT c.id FROM public.categories c WHERE c.tenant_id=t.id AND c.slug=v.cat),
  (SELECT c.id FROM public.collections c WHERE c.tenant_id=t.id AND c.slug=v.col),
  v.feat, v.pos
FROM t, (VALUES
  ('anel-solitario-lumen','Anel Solitário Lumen','Anel solitário com acabamento polido.','LMN-001',18900,24900,'aneis','novidades',true,1),
  ('anel-aparador-fino','Anel Aparador Fino','Aparador fino para compor looks.','LMN-002',9900,NULL,'aneis','mais-vendidos',false,2),
  ('colar-ponto-de-luz','Colar Ponto de Luz','Colar delicado com pingente central.','LMN-003',15900,19900,'colares','novidades',true,3),
  ('colar-corrente-veneziana','Colar Corrente Veneziana','Corrente veneziana clássica de 45cm.','LMN-004',13900,NULL,'colares','mais-vendidos',false,4),
  ('brinco-argola-media','Brinco Argola Média','Argola média leve e confortável.','LMN-005',11900,NULL,'brincos','mais-vendidos',true,5),
  ('brinco-gota-cristal','Brinco Gota Cristal','Brinco gota com cristal lapidado.','LMN-006',12900,15900,'brincos','novidades',false,6),
  ('pulseira-elos-classica','Pulseira Elos Clássica','Pulseira de elos com fecho seguro.','LMN-007',16900,NULL,'pulseiras','mais-vendidos',true,7),
  ('bracelete-fio-regulavel','Bracelete Fio Regulável','Bracelete minimalista ajustável.','LMN-008',10900,13900,'braceletes','novidades',false,8),
  ('kit-presente-essencial','Kit Presente Essencial','Kit com colar e brincos em embalagem presente.','LMN-009',24900,29900,'presentes','novidades',true,9),
  ('anel-texturizado','Anel Texturizado','Anel com textura martelada artesanal.','LMN-010',13900,NULL,'aneis','mais-vendidos',false,10)
) AS v(slug,title,descr,sku,price,compare,cat,col,feat,pos)
ON CONFLICT (tenant_id, slug) DO NOTHING;

INSERT INTO public.inventory (tenant_id, product_id, quantity)
SELECT p.tenant_id, p.id, 25 FROM public.products p
JOIN public.tenants t ON t.id = p.tenant_id AND t.slug='lumen'
ON CONFLICT DO NOTHING;

WITH t AS (SELECT id FROM public.tenants WHERE slug='lumen')
INSERT INTO public.tenant_sections (tenant_id, kind, position, data)
SELECT t.id, v.kind, v.pos, v.data::jsonb FROM t, (VALUES
  ('hero',1,'{"title":"Brilho que combina com você","subtitle":"Peças autorais feitas para o dia a dia.","cta":{"label":"Ver novidades","href":"/colecao/novidades"}}'),
  ('categories',2,'{"title":"Categorias"}'),
  ('featured',3,'{"title":"Destaques"}'),
  ('collection',4,'{"title":"Mais vendidos","slug":"mais-vendidos"}')
) AS v(kind,pos,data)
WHERE NOT EXISTS (SELECT 1 FROM public.tenant_sections s WHERE s.tenant_id = t.id);
