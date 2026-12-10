/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CA?: string
  readonly VITE_X_URL?: string
  readonly VITE_API_BASE?: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}
