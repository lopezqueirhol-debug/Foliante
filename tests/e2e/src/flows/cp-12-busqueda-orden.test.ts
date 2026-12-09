import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, type WebDriver } from 'selenium-webdriver';
import { createDriver } from '../driver';
import { DEMO_USER } from '../config';
import { runCase } from '../helpers/evidence';
import { uniqueIsbn } from '../helpers/data';
import { LoginPage } from '../pages/login-page';
import { BooksPage } from '../pages/books-page';

describe('CP-12 Busqueda y orden (HU-12 y HU-13)', () => {
  let driver: WebDriver;

  before(async () => {
    driver = await createDriver();
  });

  after(async () => {
    await driver.quit();
  });

  it('busca un libro por titulo y muestra el mensaje sin resultados', async () => {
    await runCase(
      {
        cp: 'CP-12',
        hu: 'HU-12 y HU-13',
        name: 'busca un libro por titulo y muestra el mensaje sin resultados',
        driver,
      },
      async () => {
        const login = new LoginPage(driver);
        await login.open();
        await login.login(DEMO_USER.email, DEMO_USER.password);
        await driver.wait(until.urlContains('/dashboard'), 5000);

        const books = new BooksPage(driver);
        await books.open();

        const title = `Prueba busqueda ${Date.now()}`;
        await books.createBook(title, uniqueIsbn());

        await books.search('Prueba busqueda');
        await books.waitForItem(title);
        assert.equal(await books.hasBook(title), true);

        await books.search('zzz-no-existe');
        await driver.wait(async () => (await books.filteredEmptyText()) !== null, 5000);
        assert.match((await books.filteredEmptyText()) ?? '', /No se encontraron libros/);

        await books.search('');
        await books.waitForItem(title);
        assert.equal(await books.hasBook(title), true);
      }
    );
  });
});
