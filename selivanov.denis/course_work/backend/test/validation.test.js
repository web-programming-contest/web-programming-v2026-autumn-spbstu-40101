import assert from 'node:assert/strict';
import test from 'node:test';
import {parseOrderRequest} from '../src/validation.js';

const checkout = {
  phone: '+7 999 123-45-67',
  fulfillment: 'pickup',
  payment: 'cash',
  giftWrap: false,
};

test('Ограничение количества действует на сумму повторяющихся позиций', () => {
  assert.throws(
    () =>
      parseOrderRequest({
        ...checkout,
        items: [
          {productId: 1, quantity: 999},
          {productId: 1, quantity: 1},
        ],
      }),
    {status: 400},
  );
});

test('Повторяющиеся позиции объединяются на границе ограничения', () => {
  const order = parseOrderRequest({
    ...checkout,
    items: [
      {productId: 1, quantity: 500},
      {productId: 1, quantity: 499},
    ],
  });
  assert.deepEqual(order.items, [{productId: 1, quantity: 999}]);
});
