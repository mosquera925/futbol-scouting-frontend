
import { mkdir, writeFile } from 'node:fs/promises';

const apiUrl = (
  process.env.API_URL ||
  'https://futbol-scouting-backend.onrender.com/api'
).trim().replace(/\/$/, '');

if (!/^https:\/\/.+/i.test(apiUrl)) {
  throw new Error(
    'API_URL no está configurada correctamente. Se requiere una URL HTTPS.'
  );
}

const safeUrl = JSON.stringify(apiUrl);

await mkdir(new URL('../src/assets/', import.meta.url), {
  recursive: true
});

await writeFile(
  new URL('../src/assets/runtime-config.js', import.meta.url),
  `window.FUTBOL_SCOUT_CONFIG = { apiUrl: ${safeUrl} };\n`,
  'utf8'
);

console.log(`API configurada para el frontend: ${apiUrl}`);
