grant execute on function public.is_tenant_member(uuid) to authenticated;
grant execute on function public.can_manage_tenant(uuid) to authenticated;
grant execute on function public.can_admin_tenant(uuid) to authenticated;
grant execute on function public.is_platform_admin() to authenticated;
grant execute on function public.is_tenant_member(uuid, uuid) to authenticated;
grant execute on function public.can_manage_tenant(uuid, uuid) to authenticated;
grant execute on function public.can_admin_tenant(uuid, uuid) to authenticated;
grant execute on function public.is_platform_admin(uuid) to authenticated;