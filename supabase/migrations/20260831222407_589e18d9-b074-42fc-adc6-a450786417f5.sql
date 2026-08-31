revoke execute on function public.is_tenant_member(uuid) from anon, public;
revoke execute on function public.can_manage_tenant(uuid) from anon, public;
revoke execute on function public.can_admin_tenant(uuid) from anon, public;
revoke execute on function public.is_platform_admin() from anon, public;