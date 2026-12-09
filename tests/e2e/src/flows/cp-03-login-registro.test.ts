import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, type WebDriver } from 'selenium-webdriver';
import { createDriver } from '../driver';
import { DEMO_USER } from '../config';
import { runCase } from '../helpers/evidence';
import { uniqueEmail } from '../helpers/data';
import { LoginPage } from '../pages/login-page';
import { RegisterPage } from '../pages/register-page';

describe('CP-03 Login y registro (HU-03)', () => {
  let driver: WebDriver;

  before(async () => {
    driver = await createDriver();
  });

  after(async () => {
    await driver.quit();
  });

  it('registra un usuario nuevo y muestra el mensaje de exito', async () => {
    await runCase(
      {
        cp: 'CP-03',
        hu: 'HU-03',
        name: 'registra un usuario nuevo y muestra el mensaje de exito',
        driver,
      },
      async () => {
        const register = new RegisterPage(driver);
        await register.open();
        await register.register(uniqueEmail(), 'clave-prueba-1234');

        await driver.wait(until.urlContains('/login'), 5000);

        const login = new LoginPage(driver);
        assert.match(await login.statusText(), /Cuenta creada, inicia sesion\./);
      }
    );
  });

  it('inicia sesion y guarda el token', async () => {
    await runCase(
      { cp: 'CP-03', hu: 'HU-03', name: 'inicia sesion y guarda el token', driver },
      async () => {
        const login = new LoginPage(driver);
        await login.open();
        await login.login(DEMO_USER.email, DEMO_USER.password);

        await driver.wait(until.urlContains('/dashboard'), 5000);

        const token = await driver.executeScript<string | null>(
          "return localStorage.getItem('foliante_token')"
        );
        assert.ok(token && token.length > 10, 'debe existir el token guardado');
      }
    );
  });
});
