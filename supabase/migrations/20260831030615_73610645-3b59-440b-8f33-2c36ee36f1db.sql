
CREATE OR REPLACE FUNCTION public.storage_path_tenant(_name text)
RETURNS uuid LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
DECLARE parts text[]; BEGIN
  parts := string_to_array(_name, '/');
  IF array_length(parts,1) < 2 OR parts[1] <> 'tenants' THEN RETURN NULL; END IF;
  BEGIN RETURN parts[2]::uuid; EXCEPTION WHEN others THEN RETURN NULL; END;
END; $$;
REVOKE EXECUTE ON FUNCTION public.storage_path_tenant(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.storage_path_tenant(text) TO authenticated;

CREATE POLICY "tenant_media_read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'tenant-media' AND public.is_tenant_member(public.storage_path_tenant(name)));
CREATE POLICY "tenant_media_insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'tenant-media' AND public.can_manage_tenant(public.storage_path_tenant(name)));
CREATE POLICY "tenant_media_update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'tenant-media' AND public.can_manage_tenant(public.storage_path_tenant(name)))
  WITH CHECK (bucket_id = 'tenant-media' AND public.can_manage_tenant(public.storage_path_tenant(name)));
CREATE POLICY "tenant_media_delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'tenant-media' AND public.can_manage_tenant(public.storage_path_tenant(name)));
