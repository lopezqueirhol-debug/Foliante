import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { apiDelete, apiGet, apiPost, apiPut, registerAndLogin } from '../helpers/api';
import { runCase } from '../helpers/evidence';
import { uniqueIsbn } from '../helpers/data';

interface BookBody {
  id: number;
  title: string;
  isbn: string;
}

describe('CP-15 Aislamiento de datos entre usuarios (HU-06)', () => {
  it('rechaza las peticiones sin token', async () => {
    await runCase(
      { cp: 'CP-15', hu: 'HU-06', name: 'rechaza las peticiones sin token' },
      async () => {
        const response = await apiGet('/books');

        assert.equal(response.status, 401);
      }
    );
  });

  it('no expone el libro de otro usuario', async () => {
    await runCase(
      { cp: 'CP-15', hu: 'HU-06', name: 'no expone el libro de otro usuario' },
      async () => {
        const owner = await registerAndLogin();
        const other = await registerAndLogin();

        const created = await apiPost<BookBody>(
          '/books',
          { title: `Aislado ${Date.now()}`, isbn: uniqueIsbn() },
          owner.token
        );
        assert.equal(created.status, 201);

        const bookId = created.body.id;

        const direct = await apiGet<BookBody>(`/books/${bookId}`, other.token);
        assert.equal(direct.status, 404);

        const list = await apiGet<BookBody[]>('/books', other.token);
        assert.equal(list.status, 200);
        assert.equal(
          list.body.some((book) => book.id === bookId),
          false
        );
      }
    );
  });

  it('no permite modificar ni eliminar el libro de otro usuario', async () => {
    await runCase(
      {
        cp: 'CP-15',
        hu: 'HU-06',
        name: 'no permite modificar ni eliminar el libro de otro usuario',
      },
      async () => {
        const owner = await registerAndLogin();
        const other = await registerAndLogin();

        const created = await apiPost<BookBody>(
          '/books',
          { title: `Aislado ${Date.now()}`, isbn: uniqueIsbn() },
          owner.token
        );
        assert.equal(created.status, 201);

        const bookId = created.body.id;

        const update = await apiPut<BookBody>(
          `/books/${bookId}`,
          { title: 'Intruso' },
          other.token
        );
        assert.equal(update.status, 404);

        const remove = await apiDelete(`/books/${bookId}`, other.token);
        assert.equal(remove.status, 404);

        const stillThere = await apiGet<BookBody>(`/books/${bookId}`, owner.token);
        assert.equal(stillThere.status, 200);
      }
    );
  });

  it('permite al dueño consultar, modificar y eliminar su libro', async () => {
    await runCase(
      {
        cp: 'CP-15',
        hu: 'HU-06',
        name: 'permite al dueño consultar, modificar y eliminar su libro',
      },
      async () => {
        const owner = await registerAndLogin();

        const created = await apiPost<BookBody>(
          '/books',
          { title: `Propio ${Date.now()}`, isbn: uniqueIsbn() },
          owner.token
        );
        assert.equal(created.status, 201);

        const bookId = created.body.id;

        const read = await apiGet<BookBody>(`/books/${bookId}`, owner.token);
        assert.equal(read.status, 200);

        const update = await apiPut<BookBody>(
          `/books/${bookId}`,
          { title: 'Actualizado' },
          owner.token
        );
        assert.equal(update.status, 200);
        assert.equal(update.body.title, 'Actualizado');

        const remove = await apiDelete(`/books/${bookId}`, owner.token);
        assert.equal(remove.status, 204);
      }
    );
  });
});
