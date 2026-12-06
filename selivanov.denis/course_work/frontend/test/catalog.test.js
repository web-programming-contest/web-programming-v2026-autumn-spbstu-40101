import assert from 'node:assert/strict';
import test from 'node:test';
import {filterGoods} from '../src/features/catalog/filterGoods.js';

const products = [
  {
    id: 1,
    priceRub: 1000,
    category: 'Часы',
    color: 'белый',
    rating: 5,
    publishedAt: '2026-01-01',
    isNew: true,
  },
  {
    id: 2,
    priceRub: 2000,
    category: 'Часы',
    color: 'чёрный',
    rating: 4,
    publishedAt: '2026-02-01',
    isNew: false,
  },
  {
    id: 3,
    priceRub: 3000,
    category: 'Наушники',
    color: 'белый',
    rating: 3,
    publishedAt: '2026-03-01',
    isNew: false,
  },
];
const empty = {min: '', max: '', categories: [], colors: []};

test('Пустой выбор и выбор всех значений фильтров дают одинаковый список', () => {
  const all = {
    ...empty,
    categories: ['Часы', 'Наушники'],
    colors: ['белый', 'чёрный'],
  };
  assert.deepEqual(
    filterGoods(products, empty, 'newest'),
    filterGoods(products, all, 'newest'),
  );
  assert.equal(filterGoods(products, empty, 'newest')[0].id, 1);
  assert.deepEqual(
    products.map((product) => product.id),
    [1, 2, 3],
  );
});

test('Цена, категория и цвет применяются одновременно с включёнными границами цены', () => {
  const result = filterGoods(
    products,
    {min: '2000', max: '3000', categories: ['Часы'], colors: ['чёрный']},
    'cheap',
  );
  assert.deepEqual(
    result.map((product) => product.id),
    [2],
  );
});
