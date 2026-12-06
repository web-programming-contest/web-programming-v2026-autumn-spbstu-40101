import {useEffect, useState} from 'react';
import {apiRequest} from '../../api/client.js';
import {useAuth} from '../auth/AuthProvider.jsx';

export default function useGoods() {
  const {expireSession} = useAuth();
  const [goods, setGoods] = useState([]);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    apiRequest('/goods', {signal: controller.signal})
      .then((products) => {
        if (controller.signal.aborted) {
          return;
        }
        setGoods(products);
        setStatus('ready');
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }
        if (error.cause === 401) {
          expireSession();
        } else {
          setStatus('error');
        }
      });
    return () => controller.abort();
  }, [attempt, expireSession]);

  return {goods, status, retry: () => setAttempt((value) => value + 1)};
}
