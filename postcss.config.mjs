// Tailwind v4 pelo PostCSS: o loader do Turbopack não recompilava o CSS no hot reload.
const config = { plugins: { "@tailwindcss/postcss": {} } };
export default config;
