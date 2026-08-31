create or replace function public.is_tenant_member(_tenant_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_tenant_member(_tenant_id, auth.uid());
$$;

create or replace function public.can_manage_tenant(_tenant_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.can_manage_tenant(_tenant_id, auth.uid());
$$;

create or replace function public.can_admin_tenant(_tenant_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.can_admin_tenant(_tenant_id, auth.uid());
$$;

create or replace function public.is_platform_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_platform_admin(auth.uid());
$$;

grant execute on function public.is_tenant_member(uuid) to authenticated, anon, service_role;
grant execute on function public.can_manage_tenant(uuid) to authenticated, anon, service_role;
grant execute on function public.can_admin_tenant(uuid) to authenticated, anon, service_role;
grant execute on function public.is_platform_admin() to authenticated, anon, service_role;