import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, type WebDriver } from 'selenium-webdriver';
import { createDriver } from '../driver';
import { DEMO_USER } from '../config';
import { captureEvidence } from '../helpers/evidence';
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
    const dialog = await books.openCreateModal();
    await books.submitModal(dialog);

    assert.match(await books.modalAlertText(dialog), /El titulo es obligatorio\./);
    await books.closeModal(dialog);

    await captureEvidence(driver, 'cp-14-titulo-obligatorio');
  });

  it('rechaza un ISBN con longitud invalida', async () => {
    const dialog = await books.openCreateModal();
    await books.fillModalField(dialog, 'Titulo', `Prueba isbn invalido ${Date.now()}`);
    await books.fillModalField(dialog, 'ISBN', '123456789');
    await books.submitModal(dialog);

    assert.match(await books.modalAlertText(dialog), /ISBN debe contener 10 o 13/);
    await books.closeModal(dialog);

    await captureEvidence(driver, 'cp-14-isbn-invalido');
  });

  it('rechaza un ISBN duplicado', async () => {
    const isbn = uniqueIsbn();
    await books.createBook(`Prueba duplicado base ${Date.now()}`, isbn);

    const dialog = await books.openCreateModal();
    await books.fillModalField(dialog, 'Titulo', `Prueba duplicado ${Date.now()}`);
    await books.fillModalField(dialog, 'ISBN', isbn);
    await books.submitModal(dialog);

    assert.match(await books.modalAlertText(dialog), /El ISBN ya esta registrado en otro libro\./);
    await books.closeModal(dialog);

    await captureEvidence(driver, 'cp-14-isbn-duplicado');
  });

  it('rechaza un año fuera de rango', async () => {
    const dialog = await books.openCreateModal();
    await books.fillModalField(dialog, 'Titulo', `Prueba año ${Date.now()}`);
    await books.fillModalField(dialog, 'ISBN', uniqueIsbn());
    await books.fillModalField(dialog, 'Año de publicacion', '1449');
    await books.submitModal(dialog);

    assert.match(await books.modalAlertText(dialog), /año debe estar entre/);
    await books.closeModal(dialog);

    await captureEvidence(driver, 'cp-14-anio-fuera-de-rango');
  });

  it('edita el titulo de un libro', async () => {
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

    await captureEvidence(driver, 'cp-14-editar-libro');
  });

  it('cancela la eliminacion de un libro', async () => {
    const title = `Prueba cancelar ${Date.now()}`;
    await books.createBook(title, uniqueIsbn());

    await books.clickInItem(title, 'Eliminar');
    await books.waitForItemButton(title, 'Confirmar eliminacion');
    await books.clickInItem(title, 'Cancelar');
    await books.waitForItemButton(title, 'Eliminar');

    assert.equal(await books.hasBook(title), true);

    await captureEvidence(driver, 'cp-14-cancelar-eliminacion');
  });
});
