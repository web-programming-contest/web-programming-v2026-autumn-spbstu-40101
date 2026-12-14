import {useState} from 'react';
import {useNavigate} from 'react-router-dom';

function AuthPage() {
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const users = JSON.parse(localStorage.getItem('gadget-hub-users') || '[]');

    if (isRegister) {
      if (password.length < 6) {
        setError('Пароль должен содержать минимум 6 символов');
        return;
      }

      if (password !== confirmPassword) {
        setError('Пароли не совпадают');
        return;
      }

      if (users.some((user) => user.email === email)) {
        setError('Пользователь с такой почтой уже существует');
        return;
      }

      const newUser = {
        id: Date.now(),
        name,
        email,
        password,
      };

      users.push(newUser);

      localStorage.setItem('gadget-hub-users', JSON.stringify(users));

      localStorage.setItem(
        'gadget-hub-user',
        JSON.stringify({
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
        }),
      );

      navigate('/');
    } else {
      const user = users.find(
        (item) => item.email === email && item.password === password,
      );

      if (!user) {
        setError('Неверная почта или пароль');
        return;
      }

      localStorage.setItem(
        'gadget-hub-user',
        JSON.stringify({
          id: user.id,
          name: user.name,
          email: user.email,
        }),
      );

      navigate('/');
    }
  }

  return (
    <main className="container auth-page">
      <h1>Личный кабинет</h1>

      <div className="auth-tabs">
        <button
          className={!isRegister ? 'active' : ''}
          onClick={() => {
            setIsRegister(false);
            setError('');
          }}
        >
          Вход
        </button>

        <button
          className={isRegister ? 'active' : ''}
          onClick={() => {
            setIsRegister(true);
            setError('');
          }}
        >
          Регистрация
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {isRegister && (
          <label>
            Имя
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>
        )}

        <label>
          Электронная почта
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label>
          Пароль
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        {isRegister && (
          <label>
            Повторите пароль
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
          </label>
        )}

        {error && <p className="error">{error}</p>}

        <button type="submit" className="primary-button">
          {isRegister ? 'Зарегистрироваться' : 'Войти'}
        </button>
      </form>
    </main>
  );
}

export default AuthPage;
