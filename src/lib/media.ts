/** Converte caminhos do storage do tenant em URLs públicas servidas pela plataforma. */
export function mediaUrl(path?: string | null): string | null {
  if (!path) return null;
  if (/^(https?:)?\/\//.test(path) || path.startsWith("/")) return path;
  if (path.startsWith("tenants/")) return `/api/public/media/${path}`;
  return path;
}
