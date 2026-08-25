/**
 * The admin panel is bundled by Vite, which resolves image imports to URL strings. The server
 * tsconfig excludes src/admin/, so this declaration exists for editors and for the admin build.
 */
declare module '*.png' {
  const src: string;
  export default src;
}

declare module '*.svg' {
  const src: string;
  export default src;
}
