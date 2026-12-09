import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { By, until, type WebDriver } from 'selenium-webdriver';
import { createDriver } from '../driver';
import { DEMO_USER } from '../config';
import { runCase } from '../helpers/evidence';
import { LoginPage } from '../pages/login-page';
import { Topbar } from '../pages/topbar';

describe('CP-17 Tema claro y oscuro (HU-17)', () => {
  let driver: WebDriver;

  before(async () => {
    driver = await createDriver();
  });

  after(async () => {
    await driver.quit();
  });

  it('guarda el tema y lo aplica en el elemento html', async () => {
    await runCase(
      { cp: 'CP-17', hu: 'HU-17', name: 'guarda el tema y lo aplica en el elemento html', driver },
      async () => {
        const login = new LoginPage(driver);
        await login.open();
        await login.login(DEMO_USER.email, DEMO_USER.password);
        await driver.wait(until.urlContains('/dashboard'), 5000);

        const topbar = new Topbar(driver);
        const themeSelect = By.xpath("//label[contains(.,'Tema')]//select");

        await topbar.selectTheme('dark');
        await driver.navigate().refresh();
        await driver.wait(until.elementLocated(themeSelect), 5000);
        assert.equal(await topbar.themeValue(), 'dark');
        assert.equal(
          await driver.executeScript<string | null>(
            "return document.documentElement.getAttribute('data-theme')"
          ),
          'dark'
        );

        await topbar.selectTheme('light');
        await driver.navigate().refresh();
        await driver.wait(until.elementLocated(themeSelect), 5000);
        assert.equal(await topbar.themeValue(), 'light');
        assert.equal(
          await driver.executeScript<string | null>(
            "return document.documentElement.getAttribute('data-theme')"
          ),
          'light'
        );

        await topbar.selectTheme('system');
        assert.equal(
          await driver.executeScript<string | null>(
            "return document.documentElement.getAttribute('data-theme')"
          ),
          null
        );
      }
    );
  });
});
