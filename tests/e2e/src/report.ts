import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { CaseResult } from './helpers/evidence';

const EVIDENCE_DIR = path.resolve('evidencias');
const TEMPLATE_DIR = path.join(__dirname, '..', 'templates');
const MANIFEST = path.join(EVIDENCE_DIR, 'resultados.jsonl');
const REPORT = path.join(EVIDENCE_DIR, 'reporte.html');

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const value = values[key];
    return value === undefined || value === null ? '' : String(value);
  });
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

function renderCard(result: CaseResult, image: string | null, template: string): string {
  const approved = result.status === 'ok';

  return fill(template, {
    statusClass: approved ? 'ok' : 'fallo',
    cp: escapeHtml(result.cp),
    huClass: result.hu ? '' : 'oculto',
    hu: result.hu ? escapeHtml(result.hu) : '',
    state: approved ? 'Aprobada' : 'Fallo',
    name: escapeHtml(result.name),
    durationMs: result.durationMs,
    imageClass: image ? '' : 'oculto',
    imageSrc: image ?? 'data:,',
    imageAlt: escapeHtml(`Evidencia ${result.cp}`),
    noImageClass: image ? 'oculto' : '',
    errorClass: result.error ? '' : 'oculto',
    error: result.error ? escapeHtml(result.error) : '',
  });
}

async function main(): Promise<void> {
  const results = await readResults();
  const [page, cardTemplate] = await Promise.all([
    readFile(path.join(TEMPLATE_DIR, 'reporte.html'), 'utf8'),
    readFile(path.join(TEMPLATE_DIR, 'tarjeta.html'), 'utf8'),
  ]);

  const total = results.length;
  const passed = results.filter((result) => result.status === 'ok').length;
  const failed = total - passed;
  const totalMs = results.reduce((sum, result) => sum + result.durationMs, 0);
  const generatedAt = new Date().toLocaleString('es-CO');
  const hasResults = total > 0;

  const cards: string[] = [];
  for (const result of results) {
    const image = await imageDataUri(result.image);
    cards.push(renderCard(result, image, cardTemplate));
  }

  const html = fill(page, {
    generatedAt: escapeHtml(generatedAt),
    total,
    passed,
    failed,
    duration: `${(totalMs / 1000).toFixed(1)}s`,
    cardsClass: hasResults ? '' : 'oculto',
    emptyClass: hasResults ? 'oculto' : '',
    cards: cards.join('\n'),
  });

  await mkdir(EVIDENCE_DIR, { recursive: true });
  await writeFile(REPORT, html, 'utf8');
  console.log(`Reporte generado: ${path.relative(process.cwd(), REPORT)}`);
}

main().catch((error) => {
  console.error('No se pudo generar el reporte:', error);
  process.exit(1);
});
