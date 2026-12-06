import {randomUUID, timingSafeEqual, createHash} from 'node:crypto';
import {SESSION_TTL_MS, user} from '../config.js';

const sessions = new Map();

const digest = (value) => createHash('sha256').update(value).digest();
const safeEqual = (a, b) => timingSafeEqual(digest(a), digest(b));

export function checkCredentials(username, password) {
  const usernameOk = safeEqual(username, user.username);
  const passwordOk = safeEqual(password, user.password);
  return usernameOk && passwordOk;
}

export function createSession() {
  const token = randomUUID();
  sessions.set(token, {
    user: {id: user.id, username: user.username},
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

export function getSession(token) {
  if (!token) {
    return null;
  }
  const session = sessions.get(token);
  if (!session) {
    return null;
  }
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session;
}

export function destroySession(token) {
  if (token) {
    sessions.delete(token);
  }
}
