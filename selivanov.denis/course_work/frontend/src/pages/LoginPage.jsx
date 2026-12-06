import {useState} from 'react';
import {Navigate} from 'react-router-dom';
import Modal from '../components/Modal.jsx';
import {useAuth} from '../features/auth/AuthProvider.jsx';
import SessionStatus from '../features/auth/SessionStatus.jsx';

export default function LoginPage() {
  const {user, status, login} = useAuth();
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);

  if (status !== 'ready') {
    return <SessionStatus />;
  }
  if (user) {
    return <Navigate to="/" replace />;
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) {
      return;
    }
    const form = event.currentTarget;
    const data = new FormData(form);
    const username = data.get('username').trim();
    const password = data.get('password');
    const invalid = {};
    if (!username) {
      invalid.username = 'Заполните обязательное поле';
    }
    if (!password.trim()) {
      invalid.password = 'Заполните обязательное поле';
    }
    setErrors(invalid);

    const invalidField = Object.keys(invalid)[0];
    if (invalidField) {
      form.elements.namedItem(invalidField).focus();
      return;
    }

    setPending(true);
    try {
      await login({username, password});
    } catch (error) {
      setMessage(
        error.cause === 401
          ? 'Такого пользователя нет, возможно, неправильный логин или пароль. Проверьте данные.'
          : 'Не удалось войти. Проверьте соединение и попробуйте ещё раз.',
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="login-section">
      <h1>Добро пожаловать!</h1>
      <form
        className="login-form"
        onSubmit={submit}
        noValidate
        aria-busy={pending}
      >
        <div className="form-field">
          <label htmlFor="username">
            Логин <span aria-hidden="true">*</span>
          </label>
          <input
            id="username"
            name="username"
            autoComplete="username"
            required
            onChange={() =>
              setErrors((previous) => ({...previous, username: undefined}))
            }
            aria-invalid={Boolean(errors.username)}
            aria-describedby={errors.username ? 'username-error' : undefined}
          />
          {errors.username && (
            <p id="username-error" className="field-error">
              {errors.username}
            </p>
          )}
        </div>
        <div className="form-field">
          <label htmlFor="password">
            Пароль <span aria-hidden="true">*</span>
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            onChange={() =>
              setErrors((previous) => ({...previous, password: undefined}))
            }
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined}
          />
          {errors.password && (
            <p id="password-error" className="field-error">
              {errors.password}
            </p>
          )}
        </div>
        <button className="button" type="submit" disabled={pending}>
          {pending ? 'Входим…' : 'Войти'}
        </button>
      </form>
      {message && (
        <Modal title="Не удалось войти" onClose={() => setMessage('')}>
          <p>{message}</p>
        </Modal>
      )}
    </section>
  );
}
