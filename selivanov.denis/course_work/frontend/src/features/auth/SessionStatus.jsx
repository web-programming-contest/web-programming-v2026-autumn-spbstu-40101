import {useAuth} from './AuthProvider.jsx';

export default function SessionStatus() {
  const {status, retry} = useAuth();

  if (status === 'loading') {
    return <p role="status">Проверяем вход…</p>;
  }

  return (
    <div className="notice" role="alert">
      <p>
        Не удалось проверить вход. Проверьте соединение и попробуйте ещё раз.
      </p>
      <button className="button" onClick={retry}>
        Повторить
      </button>
    </div>
  );
}
