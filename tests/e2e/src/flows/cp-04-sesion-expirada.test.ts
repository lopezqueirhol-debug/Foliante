import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, type WebDriver } from 'selenium-webdriver';
import { createDriver } from '../driver';
import { BASE_URL, DEMO_USER } from '../config';
import { runCase } from '../helpers/evidence';
import { LoginPage } from '../pages/login-page';

describe('CP-04 Sesion expirada (HU-04)', () => {
  let driver: WebDriver;

  before(async () => {
    driver = await createDriver();
  });

  after(async () => {
    await driver.quit();
  });

  it('con un token invalido, /books redirige a /login y limpia el token', async () => {
    await runCase(
      {
        cp: 'CP-04',
        hu: 'HU-04',
        name: 'con un token invalido, /books redirige a /login y limpia el token',
        driver,
      },
      async () => {
        const login = new LoginPage(driver);
        await login.open();
        await login.login(DEMO_USER.email, DEMO_USER.password);
        await driver.wait(until.urlContains('/dashboard'), 5000);

        await driver.executeScript("localStorage.setItem('foliante_token', 'falso')");
        await driver.get(`${BASE_URL}/books`);

        await driver.wait(until.urlContains('/login'), 5000);
        assert.match(await driver.getCurrentUrl(), /\/login$/);

        const token = await driver.executeScript<string | null>(
          "return localStorage.getItem('foliante_token')"
        );
        assert.equal(token, null);
      }
    );
  });
});
