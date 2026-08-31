
-- ========== ENUMS ==========
CREATE TYPE public.tenant_status AS ENUM ('active','suspended','pending','archived');
CREATE TYPE public.tenant_role AS ENUM ('owner','admin','manager','editor','support','viewer');

-- ========== PROFILES ==========
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ========== PLATFORM ADMINS ==========
CREATE TABLE public.platform_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.platform_admins TO authenticated;
GRANT ALL ON public.platform_admins TO service_role;
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;

-- ========== PLANS ==========
CREATE TABLE public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  price_cents integer NOT NULL DEFAULT 0,
  max_products integer NOT NULL DEFAULT 50,
  max_members integer NOT NULL DEFAULT 2,
  max_storage_mb integer NOT NULL DEFAULT 500,
  max_domains integer NOT NULL DEFAULT 0,
  max_videos integer NOT NULL DEFAULT 0,
  max_coupons integer NOT NULL DEFAULT 5,
  features jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.plans TO anon, authenticated;
GRANT ALL ON public.plans TO service_role;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

-- ========== TENANTS ==========
CREATE TABLE public.tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  status public.tenant_status NOT NULL DEFAULT 'active',
  plan_id uuid REFERENCES public.plans(id),
  logo_url text,
  favicon_url text,
  description text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT tenants_slug_format CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$')
);
GRANT SELECT ON public.tenants TO anon, authenticated;
GRANT INSERT, UPDATE ON public.tenants TO authenticated;
GRANT ALL ON public.tenants TO service_role;
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.tenant_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.tenant_role NOT NULL DEFAULT 'viewer',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, user_id)
);
CREATE INDEX idx_tenant_members_tenant ON public.tenant_members(tenant_id);
CREATE INDEX idx_tenant_members_user ON public.tenant_members(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tenant_members TO authenticated;
GRANT ALL ON public.tenant_members TO service_role;
ALTER TABLE public.tenant_members ENABLE ROW LEVEL SECURITY;

-- ========== SECURITY DEFINER HELPERS ==========
CREATE OR REPLACE FUNCTION public.is_platform_admin(_user_id uuid DEFAULT auth.uid())
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.platform_admins WHERE user_id = _user_id);
$$;

CREATE OR REPLACE FUNCTION public.current_tenant_role(_tenant_id uuid, _user_id uuid DEFAULT auth.uid())
RETURNS public.tenant_role LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.tenant_members WHERE tenant_id = _tenant_id AND user_id = _user_id;
$$;

CREATE OR REPLACE FUNCTION public.is_tenant_member(_tenant_id uuid, _user_id uuid DEFAULT auth.uid())
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.tenant_members WHERE tenant_id = _tenant_id AND user_id = _user_id)
      OR public.is_platform_admin(_user_id);
$$;

-- can manage content (products, media, settings...)
CREATE OR REPLACE FUNCTION public.can_manage_tenant(_tenant_id uuid, _user_id uuid DEFAULT auth.uid())
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tenant_members
    WHERE tenant_id = _tenant_id AND user_id = _user_id
      AND role IN ('owner','admin','manager','editor')
  ) OR public.is_platform_admin(_user_id);
$$;

-- can administer the store (team, domain, plan)
CREATE OR REPLACE FUNCTION public.can_admin_tenant(_tenant_id uuid, _user_id uuid DEFAULT auth.uid())
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tenant_members
    WHERE tenant_id = _tenant_id AND user_id = _user_id AND role IN ('owner','admin')
  ) OR public.is_platform_admin(_user_id);
$$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ========== REMAINING PLATFORM TABLES ==========
CREATE TABLE public.tenant_domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  domain text NOT NULL UNIQUE,
  is_primary boolean NOT NULL DEFAULT false,
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_tenant_domains_tenant ON public.tenant_domains(tenant_id);
GRANT SELECT ON public.tenant_domains TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.tenant_domains TO authenticated;
GRANT ALL ON public.tenant_domains TO service_role;
ALTER TABLE public.tenant_domains ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.tenant_settings (
  tenant_id uuid PRIMARY KEY REFERENCES public.tenants(id) ON DELETE CASCADE,
  theme jsonb NOT NULL DEFAULT '{}'::jsonb,
  contact jsonb NOT NULL DEFAULT '{}'::jsonb,
  social jsonb NOT NULL DEFAULT '{}'::jsonb,
  menus jsonb NOT NULL DEFAULT '{}'::jsonb,
  footer jsonb NOT NULL DEFAULT '{}'::jsonb,
  checkout jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.tenant_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.tenant_settings TO authenticated;
GRANT ALL ON public.tenant_settings TO service_role;
ALTER TABLE public.tenant_settings ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.tenant_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  kind text NOT NULL,
  position integer NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_tenant_sections_tenant ON public.tenant_sections(tenant_id, position);
GRANT SELECT ON public.tenant_sections TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.tenant_sections TO authenticated;
GRANT ALL ON public.tenant_sections TO service_role;
ALTER TABLE public.tenant_sections ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.tenant_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  path text NOT NULL,
  kind text NOT NULL DEFAULT 'image',
  alt text,
  size_bytes bigint NOT NULL DEFAULT 0,
  is_public boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, path)
);
CREATE INDEX idx_tenant_media_tenant ON public.tenant_media(tenant_id);
GRANT SELECT ON public.tenant_media TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.tenant_media TO authenticated;
GRANT ALL ON public.tenant_media TO service_role;
ALTER TABLE public.tenant_media ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.tenant_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.plans(id),
  status text NOT NULL DEFAULT 'active',
  started_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id)
);
GRANT SELECT ON public.tenant_subscriptions TO authenticated;
GRANT ALL ON public.tenant_subscriptions TO service_role;
ALTER TABLE public.tenant_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE,
  actor_id uuid,
  action text NOT NULL,
  entity text,
  entity_id text,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_logs_tenant ON public.audit_logs(tenant_id, created_at DESC);
GRANT SELECT ON public.audit_logs TO authenticated;
GRANT ALL ON public.audit_logs TO service_role;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- ========== POLICIES ==========
CREATE POLICY "profiles_self_read" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_platform_admin());
CREATE POLICY "profiles_self_write" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_self_insert" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "platform_admins_read_self" ON public.platform_admins FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_platform_admin());

CREATE POLICY "plans_public_read" ON public.plans FOR SELECT TO anon, authenticated USING (is_active);
CREATE POLICY "plans_admin_all" ON public.plans FOR ALL TO authenticated
  USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

CREATE POLICY "tenants_public_read_active" ON public.tenants FOR SELECT TO anon, authenticated
  USING (status = 'active');
CREATE POLICY "tenants_member_read" ON public.tenants FOR SELECT TO authenticated
  USING (public.is_tenant_member(id));
CREATE POLICY "tenants_create_own" ON public.tenants FOR INSERT TO authenticated
  WITH CHECK (created_by = auth.uid());
CREATE POLICY "tenants_admin_update" ON public.tenants FOR UPDATE TO authenticated
  USING (public.can_admin_tenant(id)) WITH CHECK (public.can_admin_tenant(id));
CREATE POLICY "tenants_platform_all" ON public.tenants FOR ALL TO authenticated
  USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

CREATE POLICY "members_read" ON public.tenant_members FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_tenant_member(tenant_id));
CREATE POLICY "members_insert" ON public.tenant_members FOR INSERT TO authenticated
  WITH CHECK (
    public.can_admin_tenant(tenant_id)
    OR (user_id = auth.uid() AND role = 'owner'
        AND EXISTS (SELECT 1 FROM public.tenants t WHERE t.id = tenant_id AND t.created_by = auth.uid())
        AND NOT EXISTS (SELECT 1 FROM public.tenant_members m WHERE m.tenant_id = tenant_members.tenant_id))
  );
CREATE POLICY "members_update" ON public.tenant_members FOR UPDATE TO authenticated
  USING (public.can_admin_tenant(tenant_id)) WITH CHECK (public.can_admin_tenant(tenant_id));
CREATE POLICY "members_delete" ON public.tenant_members FOR DELETE TO authenticated
  USING (public.can_admin_tenant(tenant_id));

CREATE POLICY "domains_public_read" ON public.tenant_domains FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "domains_admin_write" ON public.tenant_domains FOR ALL TO authenticated
  USING (public.can_admin_tenant(tenant_id)) WITH CHECK (public.can_admin_tenant(tenant_id));

CREATE POLICY "settings_public_read" ON public.tenant_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "settings_manage" ON public.tenant_settings FOR ALL TO authenticated
  USING (public.can_manage_tenant(tenant_id)) WITH CHECK (public.can_manage_tenant(tenant_id));

CREATE POLICY "sections_public_read" ON public.tenant_sections FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "sections_manage" ON public.tenant_sections FOR ALL TO authenticated
  USING (public.can_manage_tenant(tenant_id)) WITH CHECK (public.can_manage_tenant(tenant_id));

CREATE POLICY "media_public_read" ON public.tenant_media FOR SELECT TO anon, authenticated
  USING (is_public);
CREATE POLICY "media_member_read" ON public.tenant_media FOR SELECT TO authenticated
  USING (public.is_tenant_member(tenant_id));
CREATE POLICY "media_manage" ON public.tenant_media FOR ALL TO authenticated
  USING (public.can_manage_tenant(tenant_id)) WITH CHECK (public.can_manage_tenant(tenant_id));

CREATE POLICY "subs_member_read" ON public.tenant_subscriptions FOR SELECT TO authenticated
  USING (public.is_tenant_member(tenant_id));
CREATE POLICY "subs_platform_all" ON public.tenant_subscriptions FOR ALL TO authenticated
  USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

CREATE POLICY "audit_read" ON public.audit_logs FOR SELECT TO authenticated
  USING (public.can_admin_tenant(tenant_id) OR public.is_platform_admin());

CREATE TRIGGER trg_tenants_updated BEFORE UPDATE ON public.tenants
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_settings_updated BEFORE UPDATE ON public.tenant_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_sections_updated BEFORE UPDATE ON public.tenant_sections
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ========== SEED PLANS ==========
INSERT INTO public.plans (code, name, price_cents, max_products, max_members, max_storage_mb, max_domains, max_videos, max_coupons, features) VALUES
  ('starter','Starter',0,50,2,500,0,0,5,'{"analytics":false,"custom_domain":false}'),
  ('pro','Pro',9900,500,5,5000,1,10,50,'{"analytics":true,"custom_domain":true}'),
  ('business','Business',29900,10000,25,50000,5,100,500,'{"analytics":true,"custom_domain":true,"priority_support":true}')
ON CONFLICT (code) DO NOTHING;
