
CREATE OR REPLACE FUNCTION public.create_tenant_with_owner(_name text, _slug text, _plan_code text DEFAULT 'starter')
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _tid uuid; _plan uuid; _s text;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  _s := lower(regexp_replace(coalesce(_slug,''), '[^a-zA-Z0-9-]+', '-', 'g'));
  _s := trim(both '-' from _s);
  IF length(_s) < 3 THEN RAISE EXCEPTION 'slug inválido'; END IF;
  IF EXISTS (SELECT 1 FROM public.tenants WHERE slug = _s) THEN RAISE EXCEPTION 'slug já em uso'; END IF;
  SELECT id INTO _plan FROM public.plans WHERE code = coalesce(_plan_code,'starter');
  INSERT INTO public.tenants (slug, name, status, plan_id) VALUES (_s, _name, 'active', _plan) RETURNING id INTO _tid;
  INSERT INTO public.tenant_members (tenant_id, user_id, role) VALUES (_tid, _uid, 'owner');
  INSERT INTO public.tenant_settings (tenant_id) VALUES (_tid) ON CONFLICT DO NOTHING;
  INSERT INTO public.tenant_subscriptions (tenant_id, plan_id, status) VALUES (_tid, _plan, 'active') ON CONFLICT DO NOTHING;
  INSERT INTO public.audit_logs (tenant_id, actor_id, action, entity) VALUES (_tid, _uid, 'tenant.created', 'tenant');
  RETURN _tid;
END; $$;
REVOKE EXECUTE ON FUNCTION public.create_tenant_with_owner(text,text,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_tenant_with_owner(text,text,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.claim_platform_admin()
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid();
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF EXISTS (SELECT 1 FROM public.platform_admins) THEN RETURN false; END IF;
  INSERT INTO public.platform_admins (user_id) VALUES (_uid);
  RETURN true;
END; $$;
REVOKE EXECUTE ON FUNCTION public.claim_platform_admin() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.claim_platform_admin() TO authenticated;
