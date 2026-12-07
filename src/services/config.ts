// Every backend route lives under /api. The deployed env var points at the bare
// backend host, so accept the URL with or without /api and add it when missing.
const baseUrl = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.BACKEND_URL ||
  'http://localhost:5000'
)
  .trim()
  .replace(/\/+$/, '');

export const API_BASE_URL = baseUrl.endsWith('/api') ? baseUrl : `${baseUrl}/api`;
