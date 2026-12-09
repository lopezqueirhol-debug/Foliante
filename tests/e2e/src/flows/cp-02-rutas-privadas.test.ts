import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, type WebDriver } from 'selenium-webdriver';
import { createDriver } from '../driver';
import { BASE_URL } from '../config';
import { captureEvidence } from '../helpers/evidence';

describe('CP-02 Rutas privadas (HU-02)', () => {
  let driver: WebDriver;

  before(async () => {
    driver = await createDriver();
  });

  after(async () => {
    await driver.quit();
  });

  it('sin token, /books redirige a /login', async () => {
    await driver.get(`${BASE_URL}/login`);
    await driver.executeScript("localStorage.removeItem('foliante_token')");
    await driver.get(`${BASE_URL}/books`);

    await driver.wait(until.urlContains('/login'), 5000);
    assert.match(await driver.getCurrentUrl(), /\/login$/);

    await captureEvidence(driver, 'cp-02-redireccion-login');
  });
});
