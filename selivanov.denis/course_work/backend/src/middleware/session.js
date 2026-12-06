import {SESSION_COOKIE} from '../config.js';
import {unauthorized} from '../errors.js';
import {getSession} from '../services/sessions.js';

function readCookie(header, name) {
  if (!header) {
    return undefined;
  }
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) {
      continue;
    }
    if (part.slice(0, index).trim() !== name) {
      continue;
    }
    try {
      return decodeURIComponent(part.slice(index + 1).trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
}

export function attachSession(request, _response, next) {
  request.sessionToken = readCookie(request.headers.cookie, SESSION_COOKIE);
  request.session = getSession(request.sessionToken);
  next();
}

export function requireSession(request, _response, next) {
  if (!request.session) {
    next(unauthorized());
    return;
  }
  next();
}
