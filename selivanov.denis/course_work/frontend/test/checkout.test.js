import assert from 'node:assert/strict';
import test from 'node:test';
import {validateCheckout} from '../src/features/orders/validation.js';

const values = {
  phone: '+7 999 123-45-67',
  email: '',
  fulfillment: 'pickup',
  address: '',
  payment: 'cash',
};

test('Для самовывоза достаточно телефона и оплаты, почта необязательна', () => {
  assert.deepEqual(validateCheckout(values), {});
});

test('Адрес требуется только для доставки', () => {
  assert.deepEqual(validateCheckout({...values, fulfillment: 'delivery'}), {
    address: 'Укажите адрес доставки',
  });
  assert.deepEqual(
    validateCheckout({
      ...values,
      fulfillment: 'delivery',
      address: 'ул. Барочная, 7',
    }),
    {},
  );
});

test('Пробельный телефон, неверная почта и незаполненная оплата дают ошибки', () => {
  assert.deepEqual(
    Object.keys(
      validateCheckout({...values, phone: '  ', email: 'wrong', payment: ''}),
    ),
    ['phone', 'email', 'payment'],
  );
});
