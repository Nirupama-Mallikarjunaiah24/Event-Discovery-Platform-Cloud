/// <reference types="vite/client" />

// ✅ Extends (not overrides) the built-in Vite types
interface ImportMetaEnv {
  readonly VITE_IPINFO_TOKEN: string;
  readonly VITE_GOOGLE_MAPS_KEY: string;
  readonly VITE_API_BASE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
