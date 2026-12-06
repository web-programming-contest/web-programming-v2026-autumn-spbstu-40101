import {Router as createRouter} from 'express';
import {SESSION_COOKIE, SESSION_TTL_MS} from '../config.js';
import {unauthorized} from '../errors.js';
import {requireSession} from '../middleware/session.js';
import {
  checkCredentials,
  createSession,
  destroySession,
  getSession,
} from '../services/sessions.js';
import {parseLogin} from '../validation.js';

const auth = createRouter();

const cookieOptions = {httpOnly: true, sameSite: 'lax', path: '/'};

auth.post('/auth/login', (request, response) => {
  const {username, password} = parseLogin(request.body);
  if (!checkCredentials(username, password)) {
    throw unauthorized('Неверный логин или пароль');
  }

  destroySession(request.sessionToken);
  const token = createSession();
  response.cookie(SESSION_COOKIE, token, {
    ...cookieOptions,
    maxAge: SESSION_TTL_MS,
  });
  response.json(getSession(token).user);
});

auth.post('/auth/logout', (request, response) => {
  destroySession(request.sessionToken);
  response.clearCookie(SESSION_COOKIE, cookieOptions);
  response.status(204).end();
});

auth.get('/auth/session', requireSession, (request, response) => {
  response.json(request.session.user);
});

export default auth;
