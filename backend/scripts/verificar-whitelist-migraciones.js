const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..', '..');
const dockerfile = fs.readFileSync(path.join(raiz, 'Dockerfile'), 'utf8');

function migracionesEnArbol() {
  const salida = execFileSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard', '--', 'database/migrations/*.sql'],
    { cwd: raiz, encoding: 'utf8' },
  );

  return [...new Set(
    salida
      .split(/\r?\n/)
      .filter(Boolean)
      .map((archivo) => path.basename(archivo.trim())),
  )].sort();
}

function migracionesEnDockerfile() {
  const incluidas = [];

  for (const linea of dockerfile.split(/\r?\n/)) {
    if (!/^\s*COPY\b/.test(linea)) continue;

    for (const coincidencia of linea.matchAll(/database\/migrations\/([A-Za-z0-9_.-]+\.sql)/g)) {
      incluidas.push(coincidencia[1]);
    }
  }

  return [...new Set(incluidas)].sort();
}

const enArbol = migracionesEnArbol();
const enImagen = migracionesEnDockerfile();
const faltan = enArbol.filter((archivo) => !enImagen.includes(archivo));
const sobran = enImagen.filter((archivo) => !enArbol.includes(archivo));

if (faltan.length > 0 || sobran.length > 0) {
  if (faltan.length > 0) {
    console.error(`Migraciones presentes pero NO incluidas en el Dockerfile: ${faltan.join(', ')}`);
  }
  if (sobran.length > 0) {
    console.error(`Migraciones incluidas en el Dockerfile pero NO presentes: ${sobran.join(', ')}`);
  }
  process.exit(1);
}

console.log(`Whitelist de migraciones OK (${enArbol.length}): ${enArbol.join(', ')}`);
