import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { WebDriver } from 'selenium-webdriver';

const EVIDENCE_DIR = path.resolve('evidencias');

export async function captureEvidence(driver: WebDriver, name: string): Promise<void> {
  await mkdir(EVIDENCE_DIR, { recursive: true });
  const png = await driver.takeScreenshot();
  await writeFile(path.join(EVIDENCE_DIR, `${name}.png`), png, 'base64');
}
