const storageKey = (userId) => `gadget-hub-checkout:${userId}`;

export async function prepareOrderAttempt(userId, body) {
  const canonical = JSON.stringify({
    ...body,
    items: [...body.items].sort((a, b) => a.productId - b.productId),
  });
  const hash = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(canonical),
  );
  const fingerprint = [...new Uint8Array(hash)]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('');
  const key = storageKey(userId);

  function prepare() {
    const raw = localStorage.getItem(key);
    let previous;
    try {
      previous = JSON.parse(raw);
    } catch {
      previous = null;
    }
    if (
      previous?.fingerprint === fingerprint &&
      typeof previous.id === 'string' &&
      /^[a-f0-9-]{36}$/i.test(previous.id)
    ) {
      return previous.id;
    }
    const id = crypto.randomUUID();
    localStorage.setItem(key, JSON.stringify({id, fingerprint}));
    return id;
  }

  return navigator.locks ? navigator.locks.request(key, prepare) : prepare();
}

export function clearOrderAttempt(userId, requestId) {
  try {
    const key = storageKey(userId);
    const raw = localStorage.getItem(key);
    let saved;
    try {
      saved = JSON.parse(raw);
    } catch {
      localStorage.removeItem(key);
      return true;
    }
    if (saved?.id === requestId) {
      localStorage.removeItem(key);
    }
    return true;
  } catch {
    return false;
  }
}
