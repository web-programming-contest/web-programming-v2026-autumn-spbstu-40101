import {readFile, writeFile, rename, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {ordersFile} from '../config.js';
import {badRequest, HttpError} from '../errors.js';
import {getGoodsMap} from './goods.js';

let queue = Promise.resolve();

function enqueue(task) {
  const result = queue.then(task, task);
  queue = result.catch(() => {});
  return result;
}

async function readOrders() {
  try {
    const content = await readFile(ordersFile, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

async function writeOrders(orders) {
  await mkdir(path.dirname(ordersFile), {recursive: true});
  const tmp = `${ordersFile}.tmp`;
  await writeFile(tmp, `${JSON.stringify(orders, null, 2)}\n`, 'utf8');
  await rename(tmp, ordersFile);
}

const toPublic = ({number, createdAt, itemCount, totalRub}) => ({
  number,
  createdAt,
  itemCount,
  totalRub,
});

export function listOrders(userId) {
  return enqueue(async () => {
    const orders = await readOrders();
    return orders
      .filter((order) => order.userId === userId)
      .sort((a, b) => a.number - b.number)
      .map(toPublic);
  });
}

export function createOrder(userId, data, requestId) {
  return enqueue(async () => {
    const orders = await readOrders();
    const fingerprint = createHash('sha256')
      .update(
        JSON.stringify({
          ...data,
          items: [...data.items].sort((a, b) => a.productId - b.productId),
        }),
      )
      .digest('hex');
    const previous =
      requestId &&
      orders.find(
        (order) => order.userId === userId && order.requestId === requestId,
      );
    if (previous) {
      if (previous.fingerprint !== fingerprint) {
        throw new HttpError(
          409,
          'Этот ключ отправки уже использован для другого заказа',
        );
      }
      return toPublic(previous);
    }

    const goodsMap = await getGoodsMap();
    let totalRub = 0;
    let itemCount = 0;
    const items = data.items.map(({productId, quantity}) => {
      const product = goodsMap.get(productId);
      if (!product) {
        throw badRequest(`Товар ${productId} не найден`);
      }
      totalRub += product.priceRub * quantity;
      itemCount += quantity;
      return {
        productId,
        name: product.name,
        priceRub: product.priceRub,
        quantity,
      };
    });
    const number =
      orders.reduce((max, item) => Math.max(max, item.number), 0) + 1;
    const saved = {
      number,
      userId,
      createdAt: new Date().toISOString(),
      ...data,
      items,
      itemCount,
      totalRub,
      ...(requestId && {requestId, fingerprint}),
    };
    orders.push(saved);
    await writeOrders(orders);
    return toPublic(saved);
  });
}
