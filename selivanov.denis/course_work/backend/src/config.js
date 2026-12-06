import path from 'node:path';

export const dataDir = path.resolve(import.meta.dirname, '..', 'data');
export const goodsFile = path.join(dataDir, 'goods.json');
export const ordersFile = path.join(dataDir, 'orders.json');

export const SESSION_COOKIE = 'gadget_hub_session';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const user = {
  id: '1',
  username: process.env.AUTH_USERNAME ?? 'admin',
  password: process.env.AUTH_PASSWORD ?? 'admin',
};
