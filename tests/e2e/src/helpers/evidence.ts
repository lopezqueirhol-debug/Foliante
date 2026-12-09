import { appendFile, mkdir, readdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { WebDriver } from 'selenium-webdriver';

export interface CaseInfo {
  cp: string;
  hu?: string;
  name: string;
  driver?: WebDriver;
}

export interface CaseResult {
  cp: string;
  hu: string | null;
  name: string;
  status: 'ok' | 'fallo';
  image: string | null;
  error: string | null;
  durationMs: number;
  startedAt: string;
}

const EVIDENCE_DIR = path.resolve('evidencias');
const MANIFEST = path.join(EVIDENCE_DIR, 'resultados.jsonl');
const SCREENSHOT_EXT = '.png';

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function resetEvidence(): Promise<void> {
  await mkdir(EVIDENCE_DIR, { recursive: true });
  const entries = await readdir(EVIDENCE_DIR);
  await Promise.all(
    entries
      .filter((entry) => entry.endsWith(SCREENSHOT_EXT) || entry === path.basename(MANIFEST))
      .map((entry) => unlink(path.join(EVIDENCE_DIR, entry)))
  );
}

export async function runCase(info: CaseInfo, body: () => Promise<void>): Promise<void> {
  const startedAt = new Date();
  let status: 'ok' | 'fallo' = 'ok';
  let error: string | null = null;

  try {
    await body();
  } catch (caught) {
    status = 'fallo';
    error = caught instanceof Error ? `${caught.name}: ${caught.message}` : String(caught);
    throw caught;
  } finally {
    let image: string | null = null;

    if (info.driver) {
      try {
        const fileName = `${slugify(info.cp)}-${slugify(info.name)}-${status}${SCREENSHOT_EXT}`;
        const png = await info.driver.takeScreenshot();
        await mkdir(EVIDENCE_DIR, { recursive: true });
        await writeFile(path.join(EVIDENCE_DIR, fileName), png, 'base64');
        image = fileName;
      } catch {
        image = null;
      }
    }

    const result: CaseResult = {
      cp: info.cp,
      hu: info.hu ?? null,
      name: info.name,
      status,
      image,
      error,
      durationMs: Date.now() - startedAt.getTime(),
      startedAt: startedAt.toISOString(),
    };

    await mkdir(EVIDENCE_DIR, { recursive: true });
    await appendFile(MANIFEST, `${JSON.stringify(result)}\n`, 'utf8');
  }
}
