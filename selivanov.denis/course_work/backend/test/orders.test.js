import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {
  cp,
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  rmdir,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import {pathToFileURL} from 'node:url';

test('API заказов сохраняет данные и безопасно обрабатывает повторы', async (t) => {
  const backend = path.resolve(import.meta.dirname, '..');
  const temporary = await mkdtemp(path.join(backend, '.orders-test-'));
  assert(temporary.startsWith(`${backend + path.sep}.orders-test-`));
  let server;
  try {
    await cp(path.join(backend, 'src'), path.join(temporary, 'src'), {
      recursive: true,
    });
    await mkdir(path.join(temporary, 'data'));
    await copyFile(
      path.join(backend, 'data/goods.json'),
      path.join(temporary, 'data/goods.json'),
    );
    const ordersFile = path.join(temporary, 'data/orders.json');
    await writeFile(
      ordersFile,
      JSON.stringify([
        {
          number: 10,
          userId: '1',
          createdAt: '2024-01-01T00:00:00Z',
          itemCount: 1,
          totalRub: 100,
        },
        {
          number: 20,
          userId: 'other',
          createdAt: '2024-01-01T00:00:00Z',
          itemCount: 1,
          totalRub: 200,
        },
      ]),
    );
    const {default: app} = await import(
      pathToFileURL(path.join(temporary, 'src/app.js'))
    );
    const {user} = await import(
      pathToFileURL(path.join(temporary, 'src/config.js'))
    );
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.on('listening', resolve));
    const base = `http://127.0.0.1:${server.address().port}/api/v1`;
    const login = await fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({username: user.username, password: user.password}),
    });
    const cookie = login.headers.get('set-cookie').split(';')[0];
    const data = {
      items: [{productId: 1, quantity: 2}],
      phone: '+7 999 123-45-67',
      fulfillment: 'pickup',
      payment: 'cash',
      giftWrap: false,
    };
    const post = (body, key) =>
      fetch(`${base}/orders`, {
        method: 'POST',
        headers: {
          Cookie: cookie,
          'Content-Type': 'application/json',
          ...(key && {'Idempotency-Key': key}),
        },
        body: JSON.stringify(body),
      });
    let saved;

    await t.test(
      'Сессия обязательна, старые заказы читаются с изоляцией пользователя',
      async () => {
        assert.equal((await fetch(`${base}/orders`)).status, 401);
        const response = await fetch(`${base}/orders`, {
          headers: {Cookie: cookie},
        });
        assert.deepEqual(
          (await response.json()).map((order) => order.number),
          [10],
        );
      },
    );

    await t.test(
      'Параллельные повторы создают один заказ с серверной стоимостью',
      async () => {
        const results = await Promise.all(
          Array.from({length: 3}, () =>
            post({...data, totalRub: 1}, 'same-request'),
          ),
        );
        for (const response of results) {
          assert.equal(response.status, 201);
        }
        const orders = await Promise.all(
          results.map((response) => response.json()),
        );
        saved = orders[0];
        assert.equal(new Set(orders.map((order) => order.number)).size, 1);
        const goods = JSON.parse(
          await readFile(path.join(temporary, 'data/goods.json'), 'utf8'),
        );
        assert.equal(
          saved.totalRub,
          goods.find((product) => product.id === 1).priceRub * 2,
        );
        assert.equal(saved.itemCount, 2);
        assert.deepEqual(
          Object.keys(saved).sort(),
          ['number', 'createdAt', 'itemCount', 'totalRub'].sort(),
        );
        assert.equal(JSON.parse(await readFile(ordersFile, 'utf8')).length, 3);
      },
    );

    await t.test(
      'Другие данные с прежним ключом отклоняются без новой записи',
      async () => {
        assert.equal(
          (await post({...data, phone: '+7 999 000-00-00'}, 'same-request'))
            .status,
          409,
        );
        assert.equal(JSON.parse(await readFile(ordersFile, 'utf8')).length, 3);
      },
    );

    await t.test(
      'Ошибки доставки, почты и отсутствующий товар проверяются сервером',
      async () => {
        assert.equal(
          (await post({...data, fulfillment: 'delivery'}, 'bad-delivery'))
            .status,
          400,
        );
        assert.equal(
          (await post({...data, email: 'wrong'}, 'bad-email')).status,
          400,
        );
        assert.equal(
          (
            await post(
              {...data, items: [{productId: 999999, quantity: 1}]},
              'bad-product',
            )
          ).status,
          400,
        );
      },
    );

    await t.test(
      'После ошибки записи повтор с тем же ключом сохраняется один раз',
      async () => {
        const temporaryFile = `${ordersFile}.tmp`;
        await mkdir(temporaryFile);
        const logging = t.mock.method(console, 'error', () => {});
        try {
          assert.equal((await post(data, 'write-retry')).status, 500);
        } finally {
          logging.mock.restore();
          await rmdir(temporaryFile);
        }
        assert.equal(JSON.parse(await readFile(ordersFile, 'utf8')).length, 3);
        assert.equal((await post(data, 'write-retry')).status, 201);
        assert.equal(JSON.parse(await readFile(ordersFile, 'utf8')).length, 4);
      },
    );

    await t.test(
      'Повтор после перезапуска возвращает сохранённый заказ даже без товара в каталоге',
      async () => {
        await rm(path.join(temporary, 'data/goods.json'));
        const service = pathToFileURL(
          path.join(temporary, 'src/services/orders.js'),
        ).href;
        const script =
          `const {createOrder}=await import(${JSON.stringify(service)});` +
          `const result=await createOrder("1",${JSON.stringify(
            data,
          )},"same-request");` +
          `console.log(JSON.stringify(result));`;
        const result = execFileSync(
          process.execPath,
          ['--input-type=module', '-e', script],
          {encoding: 'utf8', windowsHide: true},
        );
        assert.deepEqual(JSON.parse(result), saved);
      },
    );
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    assert(temporary.startsWith(`${backend + path.sep}.orders-test-`));
    await rm(temporary, {recursive: true, force: true});
  }
});
