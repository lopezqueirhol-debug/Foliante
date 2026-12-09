import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { CaseResult } from './helpers/evidence';

const EVIDENCE_DIR = path.resolve('evidencias');
const MANIFEST = path.join(EVIDENCE_DIR, 'resultados.jsonl');
const REPORT = path.join(EVIDENCE_DIR, 'reporte.html');

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

async function readResults(): Promise<CaseResult[]> {
  let raw = '';
  try {
    raw = await readFile(MANIFEST, 'utf8');
  } catch {
    return [];
  }

  return raw
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .map((line) => JSON.parse(line) as CaseResult);
}

async function imageDataUri(file: string | null): Promise<string | null> {
  if (!file) {
    return null;
  }

  try {
    const buffer = await readFile(path.join(EVIDENCE_DIR, file));
    return `data:image/png;base64,${buffer.toString('base64')}`;
  } catch {
    return null;
  }
}

function renderCard(result: CaseResult, image: string | null): string {
  const approved = result.status === 'ok';
  const stateText = approved ? 'Aprobada' : 'Fallo';
  const hu = result.hu ? `<span class="hu">${escapeHtml(result.hu)}</span>` : '';
  const imageBlock = image
    ? `<img src="${image}" alt="Evidencia ${escapeHtml(result.cp)}" />`
    : '<p class="no-image">Sin captura (prueba de API)</p>';
  const errorBlock = result.error ? `<pre class="error">${escapeHtml(result.error)}</pre>` : '';

  return `<article class="card ${approved ? 'ok' : 'fallo'}">
  <header>
    <span class="badge">${escapeHtml(result.cp)}</span>
    ${hu}
    <span class="state">${stateText}</span>
  </header>
  <h3>${escapeHtml(result.name)}</h3>
  <p class="meta">${result.durationMs} ms</p>
  ${imageBlock}
  ${errorBlock}
</article>`;
}

async function main(): Promise<void> {
  const results = await readResults();

  const total = results.length;
  const passed = results.filter((result) => result.status === 'ok').length;
  const failed = total - passed;
  const totalMs = results.reduce((sum, result) => sum + result.durationMs, 0);
  const generatedAt = new Date().toLocaleString('es-CO');

  const cards: string[] = [];
  for (const result of results) {
    const image = await imageDataUri(result.image);
    cards.push(renderCard(result, image));
  }

  const body =
    total === 0
      ? '<p class="empty">No hay resultados. Ejecuta las pruebas primero.</p>'
      : `<section class="cards">${cards.join('\n')}</section>`;

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Resumen de pruebas E2E - Foliante</title>
<style>
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #0f172a; color: #e2e8f0; }
  h1 { margin: 0 0 4px; font-size: 24px; }
  .sub { margin: 0 0 20px; color: #94a3b8; font-size: 13px; }
  .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin-bottom: 24px; }
  .summary div { background: #1e293b; border-radius: 10px; padding: 16px; text-align: center; }
  .summary strong { display: block; font-size: 26px; }
  .summary span { color: #94a3b8; font-size: 13px; }
  .summary .ok strong { color: #4ade80; }
  .summary .fallo strong { color: #f87171; }
  .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 16px; }
  .card { background: #1e293b; border-radius: 12px; padding: 16px; border-left: 4px solid #64748b; display: flex; flex-direction: column; gap: 8px; }
  .card.ok { border-left-color: #4ade80; }
  .card.fallo { border-left-color: #f87171; }
  .card header { display: flex; align-items: center; gap: 8px; }
  .badge { background: #334155; border-radius: 6px; padding: 2px 8px; font-size: 12px; font-weight: 600; }
  .hu { color: #94a3b8; font-size: 12px; }
  .state { margin-left: auto; font-size: 12px; font-weight: 600; }
  .card.ok .state { color: #4ade80; }
  .card.fallo .state { color: #f87171; }
  .card h3 { margin: 0; font-size: 16px; font-weight: 600; }
  .meta { margin: 0; color: #94a3b8; font-size: 12px; }
  .card img { width: 100%; border-radius: 8px; border: 1px solid #334155; }
  .no-image { margin: 0; color: #94a3b8; font-size: 12px; font-style: italic; }
  .error { margin: 0; background: #450a0a; color: #fecaca; border-radius: 8px; padding: 10px; font-size: 12px; white-space: pre-wrap; }
  .empty { color: #94a3b8; }
</style>
</head>
<body>
  <h1>Resumen de pruebas E2E</h1>
  <p class="sub">Foliante - generado el ${escapeHtml(generatedAt)}</p>
  <section class="summary">
    <div><strong>${total}</strong><span>Total</span></div>
    <div class="ok"><strong>${passed}</strong><span>Aprobadas</span></div>
    <div class="fallo"><strong>${failed}</strong><span>Fallidas</span></div>
    <div><strong>${(totalMs / 1000).toFixed(1)}s</strong><span>Duracion</span></div>
  </section>
  ${body}
</body>
</html>
`;

  await mkdir(EVIDENCE_DIR, { recursive: true });
  await writeFile(REPORT, html, 'utf8');
  console.log(`Reporte generado: ${path.relative(process.cwd(), REPORT)}`);
}

main().catch((error) => {
  console.error('No se pudo generar el reporte:', error);
  process.exit(1);
});
