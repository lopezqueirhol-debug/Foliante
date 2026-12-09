import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, type WebDriver } from 'selenium-webdriver';
import { createDriver } from '../driver';
import { DEMO_USER } from '../config';
import { runCase } from '../helpers/evidence';
import { uniqueEmail } from '../helpers/data';
import { LoginPage } from '../pages/login-page';
import { RegisterPage } from '../pages/register-page';

describe('CP-13 Errores y limites de autenticacion (HU-03)', () => {
  let driver: WebDriver;

  before(async () => {
    driver = await createDriver();
  });

  after(async () => {
    await driver.quit();
  });

  it('rechaza credenciales invalidas', async () => {
    await runCase(
      { cp: 'CP-13', hu: 'HU-03', name: 'rechaza credenciales invalidas', driver },
      async () => {
        const login = new LoginPage(driver);
        await login.open();
        await login.login(DEMO_USER.email, 'clave-incorrecta');

        assert.match(await login.errorText(), /Credenciales invalidas\./);
        assert.match(await driver.getCurrentUrl(), /\/login/);
      }
    );
  });

  it('exige correo y contrasena', async () => {
    await runCase(
      { cp: 'CP-13', hu: 'HU-03', name: 'exige correo y contrasena', driver },
      async () => {
        const login = new LoginPage(driver);
        await login.open();
        await login.login('', '');

        assert.match(await login.errorText(), /Completa el correo y la contrase/);
      }
    );
  });

  it('rechaza un correo ya registrado', async () => {
    await runCase(
      { cp: 'CP-13', hu: 'HU-03', name: 'rechaza un correo ya registrado', driver },
      async () => {
        const register = new RegisterPage(driver);
        await register.open();
        await register.register(DEMO_USER.email, 'clave-prueba-1234');

        assert.match(await register.errorText(), /El correo ya esta registrado\./);
        assert.match(await driver.getCurrentUrl(), /\/register/);
      }
    );
  });

  it('rechaza una contrasena de 7 caracteres', async () => {
    await runCase(
      { cp: 'CP-13', hu: 'HU-03', name: 'rechaza una contrasena de 7 caracteres', driver },
      async () => {
        const register = new RegisterPage(driver);
        await register.open();
        await register.register(uniqueEmail(), 'corta12');

        assert.match(await register.errorText(), /entre 8 y 72 caracteres/);
        assert.match(await driver.getCurrentUrl(), /\/register/);
      }
    );
  });

  it('acepta una contrasena de 8 caracteres en el limite', async () => {
    await runCase(
      {
        cp: 'CP-13',
        hu: 'HU-03',
        name: 'acepta una contrasena de 8 caracteres en el limite',
        driver,
      },
      async () => {
        const register = new RegisterPage(driver);
        await register.open();
        await register.register(uniqueEmail(), '12345678');

        await driver.wait(until.urlContains('/login'), 5000);
        assert.match(await new LoginPage(driver).statusText(), /Cuenta creada/);
      }
    );
  });
});
