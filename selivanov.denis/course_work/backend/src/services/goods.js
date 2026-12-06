import {readFile} from 'node:fs/promises';
import {goodsFile} from '../config.js';

let cache = null;

async function load() {
  cache ??= JSON.parse(await readFile(goodsFile, 'utf8'));
  return cache;
}

export async function getAllGoods() {
  return load();
}

export async function getGoodsByCollection(collection) {
  const goods = await load();
  if (collection === 'hits') {
    return goods.filter((item) => item.isHit);
  }
  if (collection === 'new') {
    return goods.filter((item) => item.isNew);
  }
  return goods;
}

export async function getGoodsMap() {
  const goods = await load();
  return new Map(goods.map((item) => [item.id, item]));
}
