import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, type WebDriver } from 'selenium-webdriver';
import { createDriver } from '../driver';
import { DEMO_USER } from '../config';
import { runCase } from '../helpers/evidence';
import { uniqueIsbn } from '../helpers/data';
import { LoginPage } from '../pages/login-page';
import { BooksPage } from '../pages/books-page';

describe('CP-05 CRUD de libros (HU-05)', () => {
  let driver: WebDriver;

  before(async () => {
    driver = await createDriver();
  });

  after(async () => {
    await driver.quit();
  });

  it('crea, marca como terminado y elimina un libro', async () => {
    await runCase(
      { cp: 'CP-05', hu: 'HU-05', name: 'crea, marca como terminado y elimina un libro', driver },
      async () => {
        const login = new LoginPage(driver);
        await login.open();
        await login.login(DEMO_USER.email, DEMO_USER.password);
        await driver.wait(until.urlContains('/dashboard'), 5000);

        const books = new BooksPage(driver);
        await books.open();

        const title = `Prueba CRUD ${Date.now()}`;
        await books.createBook(title, uniqueIsbn());
        assert.equal(await books.hasBook(title), true);

        await books.clickInItem(title, 'Marcar terminado');
        await books.waitForItemButton(title, 'Desmarcar');
        assert.equal(await books.itemHasButton(title, 'Desmarcar'), true);

        await books.clickInItem(title, 'Eliminar');
        await books.waitForItemButton(title, 'Confirmar eliminacion');
        await books.clickInItem(title, 'Confirmar eliminacion');

        await books.waitForNoItem(title);
        assert.equal(await books.hasBook(title), false);
      }
    );
  });
});
