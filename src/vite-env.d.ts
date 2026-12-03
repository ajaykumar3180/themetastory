/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly NEXT_PUBLIC_FORM_ENDPOINT?: string;
  readonly VITE_FORM_ENDPOINT?: string;
  readonly NEXT_PUBLIC_WHATSAPP_NUMBER?: string;
  readonly VITE_WHATSAPP_NUMBER?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
