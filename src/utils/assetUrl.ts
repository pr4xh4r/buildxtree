const BASE = import.meta.env.BASE_URL;

/** Resolve a public/ asset path against Vite's BASE_URL for GitHub Pages compatibility. */
export function assetUrl(path: string): string {
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) {
    return path;
  }
  return `${BASE}${path.replace(/^\/+/, '')}`;
}
