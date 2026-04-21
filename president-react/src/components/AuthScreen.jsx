import { useState } from 'react';
import { useAccountStore } from '../store/useAccountStore';

export function AuthScreen({ onSuccess, onSkip }) {
  const { register, login } = useAccountStore();
  const [mode, setMode]         = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const switchMode = (m) => { setMode(m); setError(''); setConfirm(''); };

  const handle = () => {
    setError('');

    if (!username.trim()) { setError('Введите имя пользователя'); return; }
    if (!password)        { setError('Введите пароль'); return; }

    if (mode === 'register') {
      if (password.length < 4)      { setError('Пароль минимум 4 символа'); return; }
      if (password !== confirm)     { setError('Пароли не совпадают'); return; }
    }

    setLoading(true);
    const res = mode === 'register'
      ? register(username.trim(), password)
      : login(username.trim(), password);
    setLoading(false);

    if (!res.ok) {
      setError(res.msg);
    } else {
      // Успех — закрываем экран
      onSuccess?.(res.user);
    }
  };

  const handleKey = (e) => { if (e.key === 'Enter') handle(); };

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-icon">🏛️</div>
        <h2 className="auth-title">Симулятор Президента</h2>

        <div className="auth-tabs">
          <button
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            🔑 Вход
          </button>
          <button
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            📝 Регистрация
          </button>
        </div>

        <div className="auth-form">
          <div className="auth-field">
            <label className="auth-label">Имя пользователя</label>
            <input
              className="auth-input"
              placeholder="минимум 3 символа"
              value={username}
              onChange={e => setUsername(e.target.value)}
              onKeyDown={handleKey}
              autoFocus
              autoComplete="username"
            />
          </div>

          <div className="auth-field">
            <label className="auth-label">Пароль</label>
            <input
              className="auth-input"
              type="password"
              placeholder={mode === 'register' ? 'минимум 4 символа' : ''}
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={handleKey}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            />
          </div>

          {mode === 'register' && (
            <div className="auth-field">
              <label className="auth-label">Повторите пароль</label>
              <input
                className="auth-input"
                type="password"
                placeholder="повторите пароль"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                onKeyDown={handleKey}
                autoComplete="new-password"
              />
            </div>
          )}

          {error && (
            <div className="auth-error">⚠️ {error}</div>
          )}

          <button
            className="btn btn-primary auth-submit"
            onClick={handle}
            disabled={loading}
          >
            {loading
              ? '⏳ Загрузка...'
              : mode === 'register'
                ? '📝 Создать аккаунт'
                : '🔑 Войти'}
          </button>
        </div>

        {onSkip && (
          <button
            className="btn btn-ghost auth-skip"
            onClick={onSkip}
          >
            Играть без аккаунта →
          </button>
        )}

        <p className="auth-hint">
          {mode === 'register'
            ? 'Данные хранятся локально в браузере. Экспорт/импорт доступен в настройках.'
            : 'Войдите чтобы сохранять прогресс и участвовать в таблице лидеров.'}
        </p>
      </div>
    </div>
  );
}
