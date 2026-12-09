import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, type WebDriver } from 'selenium-webdriver';
import { createDriver } from '../driver';
import { DEMO_USER } from '../config';
import { runCase } from '../helpers/evidence';
import { LoginPage } from '../pages/login-page';
import { Topbar } from '../pages/topbar';

describe('CP-09 Navegacion y cierre de sesion (HU-09)', () => {
  let driver: WebDriver;

  before(async () => {
    driver = await createDriver();
  });

  after(async () => {
    await driver.quit();
  });

  it('navega entre modulos y cierra sesion', async () => {
    await runCase(
      { cp: 'CP-09', hu: 'HU-09', name: 'navega entre modulos y cierra sesion', driver },
      async () => {
        const login = new LoginPage(driver);
        await login.open();
        await login.login(DEMO_USER.email, DEMO_USER.password);
        await driver.wait(until.urlContains('/dashboard'), 5000);

        const topbar = new Topbar(driver);

        await topbar.goTo('Libros');
        await driver.wait(until.urlContains('/books'), 5000);

        await topbar.goTo('Inicio');
        await driver.wait(until.urlContains('/dashboard'), 5000);

        await topbar.logout();
        assert.match(await driver.getCurrentUrl(), /\/login$/);
      }
    );
  });
});
