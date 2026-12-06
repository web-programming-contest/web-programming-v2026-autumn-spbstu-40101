import {Router as createRouter} from 'express';
import {badRequest} from '../errors.js';
import {requireSession} from '../middleware/session.js';
import {createOrder, listOrders} from '../services/orders.js';
import {parseOrderRequest} from '../validation.js';

const orders = createRouter();

orders.use('/orders', requireSession);

orders.get('/orders', async (request, response) => {
  response.json(await listOrders(request.session.user.id));
});

orders.post('/orders', async (request, response) => {
  const data = parseOrderRequest(request.body);
  const requestId = request.get('Idempotency-Key');
  if (
    requestId !== undefined &&
    (!requestId.trim() || requestId.length > 128)
  ) {
    throw badRequest('Idempotency-Key должен содержать от 1 до 128 символов');
  }
  const order = await createOrder(request.session.user.id, data, requestId);

  response.status(201).json(order);
});

export default orders;
