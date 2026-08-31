revoke execute on function public.is_platform_admin(uuid) from authenticated, anon, public;
revoke execute on function public.current_tenant_role(uuid, uuid) from authenticated, anon, public;
revoke execute on function public.is_tenant_member(uuid, uuid) from authenticated, anon, public;
revoke execute on function public.can_manage_tenant(uuid, uuid) from authenticated, anon, public;
revoke execute on function public.can_admin_tenant(uuid, uuid) from authenticated, anon, public;
revoke execute on function public.storage_path_tenant(text) from authenticated, anon, public;