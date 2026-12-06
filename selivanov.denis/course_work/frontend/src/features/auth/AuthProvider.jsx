import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {apiRequest} from '../../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({children}) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');

    apiRequest('/auth/session', {signal: controller.signal})
      .then((sessionUser) => {
        if (controller.signal.aborted) {
          return;
        }
        setUser(sessionUser);
        setStatus('ready');
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }
        setUser(null);
        setStatus(error.cause === 401 ? 'ready' : 'error');
      });

    return () => controller.abort();
  }, [attempt]);

  async function login(credentials) {
    const sessionUser = await apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
    });
    setUser(sessionUser);
  }

  async function logout() {
    await apiRequest('/auth/logout', {method: 'POST'});
    setUser(null);
  }

  function retry() {
    setAttempt((value) => value + 1);
  }

  const expireSession = useCallback(() => setUser(null), []);

  return (
    <AuthContext.Provider
      value={{user, status, login, logout, retry, expireSession}}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
