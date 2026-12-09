import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, type WebDriver } from 'selenium-webdriver';
import { createDriver } from '../driver';
import { DEMO_USER } from '../config';
import { runCase } from '../helpers/evidence';
import { LoginPage } from '../pages/login-page';
import { DashboardPage } from '../pages/dashboard-page';

describe('CP-07 Tarjetas del dashboard (HU-07)', () => {
  let driver: WebDriver;

  before(async () => {
    driver = await createDriver();
  });

  after(async () => {
    await driver.quit();
  });

  it('muestra las cifras de resumen de forma coherente', async () => {
    await runCase(
      {
        cp: 'CP-07',
        hu: 'HU-07',
        name: 'muestra las cifras de resumen de forma coherente',
        driver,
      },
      async () => {
        const login = new LoginPage(driver);
        await login.open();
        await login.login(DEMO_USER.email, DEMO_USER.password);
        await driver.wait(until.urlContains('/dashboard'), 5000);

        const dashboard = new DashboardPage(driver);
        await dashboard.open();

        const total = await dashboard.statValue('Libros');
        const finished = await dashboard.statValue('Terminados');
        const favorites = await dashboard.statValue('Favoritos');

        assert.ok(total >= 0, 'el total de libros no puede ser negativo');
        assert.ok(finished >= 0, 'los terminados no pueden ser negativos');
        assert.ok(favorites >= 0, 'los favoritos no pueden ser negativos');
        assert.ok(finished <= total, 'los terminados no superan el total');
        assert.ok(favorites <= total, 'los favoritos no superan el total');
        assert.equal(await dashboard.hasChart(), true);
      }
    );
  });
});
