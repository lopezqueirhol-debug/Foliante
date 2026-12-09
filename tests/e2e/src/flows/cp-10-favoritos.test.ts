import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, type WebDriver } from 'selenium-webdriver';
import { createDriver } from '../driver';
import { DEMO_USER } from '../config';
import { runCase } from '../helpers/evidence';
import { uniqueIsbn } from '../helpers/data';
import { LoginPage } from '../pages/login-page';
import { BooksPage } from '../pages/books-page';

describe('CP-10 Favoritos (HU-10)', () => {
  let driver: WebDriver;

  before(async () => {
    driver = await createDriver();
  });

  after(async () => {
    await driver.quit();
  });

  it('marca y quita un libro de favoritos y el estado persiste', async () => {
    await runCase(
      {
        cp: 'CP-10',
        hu: 'HU-10',
        name: 'marca y quita un libro de favoritos y el estado persiste',
        driver,
      },
      async () => {
        const login = new LoginPage(driver);
        await login.open();
        await login.login(DEMO_USER.email, DEMO_USER.password);
        await driver.wait(until.urlContains('/dashboard'), 5000);

        const books = new BooksPage(driver);
        await books.open();

        const title = `Prueba favorito ${Date.now()}`;
        await books.createBook(title, uniqueIsbn());

        await books.clickInItem(title, 'Favorito');
        await books.waitForItemButton(title, 'Quitar favorito');
        assert.equal(await books.itemHasButton(title, 'Quitar favorito'), true);

        await driver.navigate().refresh();
        await books.waitForItemButton(title, 'Quitar favorito');
        assert.equal(await books.itemHasButton(title, 'Quitar favorito'), true);

        await books.clickInItem(title, 'Quitar favorito');
        await books.waitForItemButton(title, 'Favorito');
        assert.equal(await books.itemHasButton(title, 'Favorito'), true);
      }
    );
  });
});
