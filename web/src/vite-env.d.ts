/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL de base de l'API, préfixe /api compris. Vide : chemin relatif /api. */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
