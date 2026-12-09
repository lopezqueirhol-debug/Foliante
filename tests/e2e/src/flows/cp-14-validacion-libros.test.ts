import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, type WebDriver } from 'selenium-webdriver';
import { createDriver } from '../driver';
import { DEMO_USER } from '../config';
import { runCase } from '../helpers/evidence';
import { uniqueIsbn } from '../helpers/data';
import { LoginPage } from '../pages/login-page';
import { BooksPage } from '../pages/books-page';

describe('CP-14 Validacion de libros (HU-05)', () => {
  let driver: WebDriver;
  let books: BooksPage;

  before(async () => {
    driver = await createDriver();

    const login = new LoginPage(driver);
    await login.open();
    await login.login(DEMO_USER.email, DEMO_USER.password);
    await driver.wait(until.urlContains('/dashboard'), 5000);

    books = new BooksPage(driver);
    await books.open();
  });

  after(async () => {
    await driver.quit();
  });

  it('exige un titulo', async () => {
    await runCase({ cp: 'CP-14', hu: 'HU-05', name: 'exige un titulo', driver }, async () => {
      const dialog = await books.openCreateModal();
      await books.submitModal(dialog);

      assert.match(await books.modalAlertText(dialog), /El titulo es obligatorio\./);
      await books.closeModal(dialog);
    });
  });

  it('rechaza un ISBN con longitud invalida', async () => {
    await runCase(
      { cp: 'CP-14', hu: 'HU-05', name: 'rechaza un ISBN con longitud invalida', driver },
      async () => {
        const dialog = await books.openCreateModal();
        await books.fillModalField(dialog, 'Titulo', `Prueba isbn invalido ${Date.now()}`);
        await books.fillModalField(dialog, 'ISBN', '123456789');
        await books.submitModal(dialog);

        assert.match(await books.modalAlertText(dialog), /ISBN debe contener 10 o 13/);
        await books.closeModal(dialog);
      }
    );
  });

  it('rechaza un ISBN duplicado', async () => {
    await runCase(
      { cp: 'CP-14', hu: 'HU-05', name: 'rechaza un ISBN duplicado', driver },
      async () => {
        const isbn = uniqueIsbn();
        await books.createBook(`Prueba duplicado base ${Date.now()}`, isbn);

        const dialog = await books.openCreateModal();
        await books.fillModalField(dialog, 'Titulo', `Prueba duplicado ${Date.now()}`);
        await books.fillModalField(dialog, 'ISBN', isbn);
        await books.submitModal(dialog);

        assert.match(
          await books.modalAlertText(dialog),
          /El ISBN ya esta registrado en otro libro\./
        );
        await books.closeModal(dialog);
      }
    );
  });

  it('rechaza un año fuera de rango', async () => {
    await runCase(
      { cp: 'CP-14', hu: 'HU-05', name: 'rechaza un año fuera de rango', driver },
      async () => {
        const dialog = await books.openCreateModal();
        await books.fillModalField(dialog, 'Titulo', `Prueba año ${Date.now()}`);
        await books.fillModalField(dialog, 'ISBN', uniqueIsbn());
        await books.fillModalField(dialog, 'Año de publicacion', '1449');
        await books.submitModal(dialog);

        assert.match(await books.modalAlertText(dialog), /año debe estar entre/);
        await books.closeModal(dialog);
      }
    );
  });

  it('edita el titulo de un libro', async () => {
    await runCase(
      { cp: 'CP-14', hu: 'HU-05', name: 'edita el titulo de un libro', driver },
      async () => {
        const original = `Prueba editar ${Date.now()}`;
        await books.createBook(original, uniqueIsbn());

        const updated = `Libro actualizado ${Date.now()}`;
        await books.clickInItem(original, 'Editar');
        const dialog = await books.waitForModal();
        await books.fillModalField(dialog, 'Titulo', updated);
        await books.submitModal(dialog);

        await driver.wait(until.stalenessOf(dialog), 5000);
        await books.waitForItem(updated);
        assert.equal(await books.hasBook(updated), true);
        assert.equal(await books.hasBook(original), false);
      }
    );
  });

  it('cancela la eliminacion de un libro', async () => {
    await runCase(
      { cp: 'CP-14', hu: 'HU-05', name: 'cancela la eliminacion de un libro', driver },
      async () => {
        const title = `Prueba cancelar ${Date.now()}`;
        await books.createBook(title, uniqueIsbn());

        await books.clickInItem(title, 'Eliminar');
        await books.waitForItemButton(title, 'Confirmar eliminacion');
        await books.clickInItem(title, 'Cancelar');
        await books.waitForItemButton(title, 'Eliminar');

        assert.equal(await books.hasBook(title), true);
      }
    );
  });
});
