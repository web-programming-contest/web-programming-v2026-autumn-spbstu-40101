const express = require('express');
const cors = require('cors');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 5000;

const GOODS_FILE = path.join(__dirname, 'data', 'goods.json');
const ORDERS_FILE = path.join(__dirname, 'data', 'orders.json');

const DEMO_PRICES = {
  1: 102099,
  2: 27990,
  3: 2000,
  4: 15199,
  5: 43999,
  6: 4990,
  7: 10590,
  8: 49990,
  9: 2299,
  10: 8990,
  11: 34990,
  12: 5990,
  13: 12990,
  14: 7990,
  15: 15990,
  16: 24990,
  17: 3990,
  18: 18990,
  19: 6990,
  20: 11990,
  21: 29990,
  22: 4990,
  23: 21990,
  24: 9990,
  25: 14990,
  26: 79990,
  27: 5490,
  28: 129990,
  29: 39990,
  30: 8990,
  31: 19990,
  32: 6990,
};

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({message: 'Gadget Hub API работает!'});
});

app.get('/api/goods', async (req, res) => {
  try {
    const data = await fs.readFile(GOODS_FILE, 'utf-8');
    const goods = JSON.parse(data);

    const goodsWithImages = goods.map((good) => ({
      ...good,
      image: `/assets/images/goods/image_${good.id}.png`,
      price: DEMO_PRICES[good.id] ?? null,
    }));

    res.json(goodsWithImages);
  } catch (error) {
    console.error('Ошибка чтения товаров:', error);

    res.status(500).json({
      message: 'Не удалось получить список товаров',
    });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    let orders = [];

    try {
      const data = await fs.readFile(ORDERS_FILE, 'utf-8');
      orders = JSON.parse(data);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }

    res.json(orders.reverse());
  } catch (error) {
    console.error('Ошибка получения заказов:', error);

    res.status(500).json({
      message: 'Не удалось получить историю заказов',
    });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const {customer, items, delivery, address, payment} = req.body;

    if (
      !customer ||
      !customer.name ||
      !customer.phone ||
      !customer.email ||
      !Array.isArray(items) ||
      items.length === 0 ||
      !delivery ||
      !payment
    ) {
      return res.status(400).json({
        message: 'Заполните все обязательные поля',
      });
    }

    if (!['pickup', 'delivery'].includes(delivery)) {
      return res.status(400).json({
        message: 'Некорректный способ получения',
      });
    }

    if (!['card', 'cash'].includes(payment)) {
      return res.status(400).json({
        message: 'Некорректный способ оплаты',
      });
    }

    if (delivery === 'delivery' && !address?.trim()) {
      return res.status(400).json({
        message: 'Укажите адрес доставки',
      });
    }

    const goodsData = await fs.readFile(GOODS_FILE, 'utf-8');
    const goods = JSON.parse(goodsData);

    const orderItems = items.map((item) => {
      const good = goods.find(
        (product) => product.id === Number(item.productId),
      );

      const quantity = Number(item.quantity);

      if (!good || !Number.isInteger(quantity) || quantity < 1) {
        throw new Error('Некорректный товар или количество');
      }

      const price = DEMO_PRICES[good.id];

      if (typeof price !== 'number') {
        throw new Error(`Не задана цена товара ${good.id}`);
      }

      return {
        productId: good.id,
        name: good.name,
        price,
        quantity,
        subtotal: price * quantity,
      };
    });

    const total = orderItems.reduce((sum, item) => sum + item.subtotal, 0);

    let orders = [];

    try {
      const data = await fs.readFile(ORDERS_FILE, 'utf-8');
      orders = JSON.parse(data);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }

    const order = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      status: 'Новый',
      customer,
      items: orderItems,
      total,
      delivery,
      address: delivery === 'delivery' ? address : '',
      payment,
    };

    orders.push(order);

    await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), 'utf-8');

    res.status(201).json({
      message: 'Заказ успешно оформлен',
      orderId: order.id,
    });
  } catch (error) {
    console.error('Ошибка сохранения заказа:', error);

    res.status(500).json({
      message: 'Не удалось оформить заказ',
    });
  }
});

app.listen(PORT, () => {
  console.warn(`Сервер запущен на http://localhost:${PORT}`);
});
