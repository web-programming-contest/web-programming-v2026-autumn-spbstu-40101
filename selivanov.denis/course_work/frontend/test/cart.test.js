import assert from 'node:assert/strict';
import test from 'node:test';
import {parseCart, parseCartState} from '../src/features/cart/storage.js';

test('Повреждённая корзина и некорректные строки не мешают загрузке', () => {
  assert.deepEqual(parseCart('{broken'), []);
  assert.deepEqual(parseCart('{"items":[]}'), []);
  assert.deepEqual(
    parseCart(
      JSON.stringify([
        null,
        {productId: -1, quantity: 2},
        {productId: 1, quantity: -5},
        {productId: 2, quantity: '3'},
        {productId: 3, quantity: 2},
      ]),
    ),
    [{productId: 3, quantity: 2}],
  );
});

test('Дубли в хранилище объединяются с серверным ограничением количества', () => {
  assert.deepEqual(
    parseCart(
      JSON.stringify([
        {productId: 1, quantity: 500},
        {productId: 1, quantity: 600},
        {productId: 2, quantity: 1},
      ]),
    ),
    [
      {productId: 1, quantity: 999},
      {productId: 2, quantity: 1},
    ],
  );
});

test('Старый массив корзины читается, отметки завершённых заказов проверяются', () => {
  const items = [{productId: 1, quantity: 2}];
  assert.deepEqual(parseCartState(JSON.stringify(items)), {
    items,
    completedOrders: [],
  });
  assert.deepEqual(
    parseCartState(
      JSON.stringify({
        items,
        completedOrders: [1, 1, -2, '3', null, 4],
      }),
    ),
    {items, completedOrders: [1, 4]},
  );
});
