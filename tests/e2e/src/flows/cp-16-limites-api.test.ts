import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { apiGet, apiPost, errorMessages, registerAndLogin } from '../helpers/api';
import { runCase } from '../helpers/evidence';
import { uniqueEmail, uniqueIsbn } from '../helpers/data';

describe('CP-16 Limites y validaciones de la API (HU-05 y HU-12)', () => {
  it('valida el id de libro', async () => {
    await runCase({ cp: 'CP-16', hu: 'HU-05 y HU-12', name: 'valida el id de libro' }, async () => {
      const user = await registerAndLogin();

      for (const id of ['0', '-1', 'abc']) {
        const response = await apiGet(`/books/${id}`, user.token);
        assert.equal(response.status, 400, `id ${id} debe devolver 400`);
        assert.ok(errorMessages(response.body).length > 0);
      }
    });
  });

  it('devuelve 404 para un id inexistente', async () => {
    await runCase(
      { cp: 'CP-16', hu: 'HU-05 y HU-12', name: 'devuelve 404 para un id inexistente' },
      async () => {
        const user = await registerAndLogin();

        const response = await apiGet('/books/999999999', user.token);
        assert.equal(response.status, 404);
      }
    );
  });

  it('rechaza filtros invalidos', async () => {
    await runCase(
      { cp: 'CP-16', hu: 'HU-05 y HU-12', name: 'rechaza filtros invalidos' },
      async () => {
        const user = await registerAndLogin();
        const search = 'a'.repeat(101);

        const status = await apiGet('/books?status=foo', user.token);
        assert.equal(status.status, 400);

        const favorite = await apiGet('/books?favorite=si', user.token);
        assert.equal(favorite.status, 400);

        const sort = await apiGet('/books?sort=bogus', user.token);
        assert.equal(sort.status, 400);

        const tooLong = await apiGet(`/books?search=${search}`, user.token);
        assert.equal(tooLong.status, 400);
      }
    );
  });

  it('rechaza el registro con datos invalidos', async () => {
    await runCase(
      { cp: 'CP-16', hu: 'HU-05 y HU-12', name: 'rechaza el registro con datos invalidos' },
      async () => {
        const invalidEmail = await apiPost('/auth/register', {
          email: 'no-es-correo',
          password: 'clave-prueba-1234',
        });
        assert.equal(invalidEmail.status, 400);

        const shortPassword = await apiPost('/auth/register', {
          email: uniqueEmail(),
          password: 'corta12',
        });
        assert.equal(shortPassword.status, 400);
      }
    );
  });

  it('rechaza un correo ya registrado', async () => {
    await runCase(
      { cp: 'CP-16', hu: 'HU-05 y HU-12', name: 'rechaza un correo ya registrado' },
      async () => {
        const user = await registerAndLogin();

        const duplicate = await apiPost('/auth/register', {
          email: user.email,
          password: user.password,
        });
        assert.equal(duplicate.status, 409);
      }
    );
  });

  it('rechaza el login con credenciales invalidas', async () => {
    await runCase(
      { cp: 'CP-16', hu: 'HU-05 y HU-12', name: 'rechaza el login con credenciales invalidas' },
      async () => {
        const user = await registerAndLogin();

        const response = await apiPost('/auth/login', {
          email: user.email,
          password: 'clave-incorrecta',
        });
        assert.equal(response.status, 401);
      }
    );
  });

  it('valida el cuerpo del libro', async () => {
    await runCase(
      { cp: 'CP-16', hu: 'HU-05 y HU-12', name: 'valida el cuerpo del libro' },
      async () => {
        const user = await registerAndLogin();
        const title = `Limites ${Date.now()}`;

        const emptyTitle = await apiPost('/books', { title: '', isbn: uniqueIsbn() }, user.token);
        assert.equal(emptyTitle.status, 400);

        const badIsbn = await apiPost('/books', { title, isbn: 'abc' }, user.token);
        assert.equal(badIsbn.status, 400);

        const badYear = await apiPost(
          '/books',
          { title, isbn: uniqueIsbn(), publishedYear: 1449 },
          user.token
        );
        assert.equal(badYear.status, 400);

        const badDate = await apiPost(
          '/books',
          { title, isbn: uniqueIsbn(), finishedAt: '2026-02-30' },
          user.token
        );
        assert.equal(badDate.status, 400);

        const badFavorite = await apiPost(
          '/books',
          { title, isbn: uniqueIsbn(), isFavorite: 'si' },
          user.token
        );
        assert.equal(badFavorite.status, 400);
      }
    );
  });
});
