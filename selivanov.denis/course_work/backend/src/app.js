import express from 'express';
import {HttpError} from './errors.js';
import {attachSession} from './middleware/session.js';
import auth from './routes/auth.js';
import goods from './routes/goods.js';
import health from './routes/health.js';
import orders from './routes/orders.js';

const app = express();

app.disable('x-powered-by');
app.use('/api/v1', express.json({limit: '100kb'}), attachSession);
app.use('/api/v1', health);
app.use('/api/v1', auth);
app.use('/api/v1', goods);
app.use('/api/v1', orders);
app.use('/api/v1', (_request, response) => {
  response.status(404).json({message: 'Маршрут не найден'});
});

app.use((error, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }
  if (error instanceof HttpError) {
    response.status(error.status).json({message: error.message});
    return;
  }
  if (
    Number.isInteger(error.status) &&
    error.status >= 400 &&
    error.status < 500
  ) {
    response
      .status(error.status)
      .json({message: 'Некорректные данные запроса'});
    return;
  }
  console.error(error);
  response.status(500).json({message: 'Внутренняя ошибка сервера'});
});

export default app;
