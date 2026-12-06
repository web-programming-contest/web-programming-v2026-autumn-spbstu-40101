import {Router as createRouter} from 'express';

const health = createRouter();

health.get('/health', (_request, response) => {
  response.json({status: 'ok'});
});

export default health;
