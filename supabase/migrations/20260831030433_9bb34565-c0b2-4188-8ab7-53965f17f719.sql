
REVOKE EXECUTE ON FUNCTION public.is_platform_admin(uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.is_tenant_member(uuid, uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.can_manage_tenant(uuid, uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.can_admin_tenant(uuid, uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.current_tenant_role(uuid, uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM anon, authenticated, public;
GRANT EXECUTE ON FUNCTION public.is_platform_admin(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_tenant_member(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_manage_tenant(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_admin_tenant(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_tenant_role(uuid, uuid) TO authenticated;
