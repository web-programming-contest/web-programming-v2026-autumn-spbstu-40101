import {badRequest} from './errors.js';

const isObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_QUANTITY = 999;

export function parseLogin(body) {
  if (!isObject(body)) {
    throw badRequest('Тело запроса должно быть JSON-объектом');
  }
  const {username, password} = body;
  if (typeof username !== 'string' || username.length === 0) {
    throw badRequest('Поле username обязательно');
  }
  if (typeof password !== 'string' || password.length === 0) {
    throw badRequest('Поле password обязательно');
  }
  return {username, password};
}

export function parseCollection(value) {
  if (value === undefined) {
    return undefined;
  }
  if (value === 'hits' || value === 'new') {
    return value;
  }
  throw badRequest('Параметр collection должен быть hits или new');
}

export function parseOrderRequest(body) {
  if (!isObject(body)) {
    throw badRequest('Тело запроса должно быть JSON-объектом');
  }

  const {items, phone, email, fulfillment, address, payment, giftWrap} = body;

  if (!Array.isArray(items) || items.length === 0) {
    throw badRequest('Заказ должен содержать хотя бы один товар');
  }
  const quantities = new Map();
  for (const item of items) {
    if (
      !isObject(item) ||
      !Number.isInteger(item.productId) ||
      item.productId < 1 ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > MAX_QUANTITY
    ) {
      throw badRequest('Некорректная позиция заказа');
    }
    const quantity = (quantities.get(item.productId) ?? 0) + item.quantity;
    if (quantity > MAX_QUANTITY) {
      throw badRequest(
        `Количество одного товара не должно превышать ${MAX_QUANTITY}`,
      );
    }
    quantities.set(item.productId, quantity);
  }

  if (typeof phone !== 'string' || phone.trim() === '') {
    throw badRequest('Укажите номер телефона');
  }

  let cleanEmail;
  if (email !== undefined && email !== null && email !== '') {
    if (typeof email !== 'string' || !EMAIL.test(email.trim())) {
      throw badRequest('Некорректный адрес почты');
    }
    cleanEmail = email.trim();
  }

  if (fulfillment !== 'pickup' && fulfillment !== 'delivery') {
    throw badRequest('fulfillment должен быть pickup или delivery');
  }

  let cleanAddress;
  if (fulfillment === 'delivery') {
    if (typeof address !== 'string' || address.trim() === '') {
      throw badRequest('Для доставки укажите адрес');
    }
    cleanAddress = address.trim();
  }

  if (payment !== 'card' && payment !== 'cash') {
    throw badRequest('payment должен быть card или cash');
  }
  if (typeof giftWrap !== 'boolean') {
    throw badRequest('giftWrap должен быть true или false');
  }

  return {
    items: [...quantities].map(([productId, quantity]) => ({
      productId,
      quantity,
    })),
    phone: phone.trim(),
    email: cleanEmail,
    fulfillment,
    address: cleanAddress,
    payment,
    giftWrap,
  };
}
