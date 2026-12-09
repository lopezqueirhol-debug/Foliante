import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, type WebDriver } from 'selenium-webdriver';
import { createDriver } from '../driver';
import { DEMO_USER } from '../config';
import { runCase } from '../helpers/evidence';
import { uniqueIsbn } from '../helpers/data';
import { LoginPage } from '../pages/login-page';
import { BooksPage } from '../pages/books-page';

describe('CP-11 Filtros (HU-11)', () => {
  let driver: WebDriver;

  before(async () => {
    driver = await createDriver();
  });

  after(async () => {
    await driver.quit();
  });

  it('filtra por estado terminado y vuelve a todos', async () => {
    await runCase(
      { cp: 'CP-11', hu: 'HU-11', name: 'filtra por estado terminado y vuelve a todos', driver },
      async () => {
        const login = new LoginPage(driver);
        await login.open();
        await login.login(DEMO_USER.email, DEMO_USER.password);
        await driver.wait(until.urlContains('/dashboard'), 5000);

        const books = new BooksPage(driver);
        await books.open();

        const title = `Prueba filtro ${Date.now()}`;
        await books.createBook(title, uniqueIsbn());
        await books.clickInItem(title, 'Marcar terminado');
        await books.waitForItemButton(title, 'Desmarcar');

        const initial = await books.countItems();

        await books.selectStatus('terminado');
        await driver.wait(async () => {
          if (await books.allItemsFinished()) {
            return true;
          }
          return (await books.filteredEmptyText()) !== null;
        }, 5000);
        assert.equal(await books.allItemsFinished(), true);

        await books.selectStatus('');
        await driver.wait(async () => (await books.countItems()) === initial, 5000);
        assert.equal(await books.countItems(), initial);
      }
    );
  });
});
