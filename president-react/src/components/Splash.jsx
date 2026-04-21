import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { useAccountStore } from '../store/useAccountStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { AuthScreen } from './AuthScreen';

export function Splash() {
  const { startTutorial, newGame } = useGameStore();
  const { currentUser, logout, getSaves, deleteSave } = useAccountStore();
  const { difficulty } = useSettingsStore();
  const [showSaves, setShowSaves] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [saves, setSaves] = useState({});

  const openSaves = () => {
    setSaves(getSaves());
    setShowSaves(s => !s);
  };

  const handleLoadSave = (slot) => {
    const { loadGameState } = useGameStore.getState();
    loadGameState(slot.state);
    setShowSaves(false);
  };

  const handleDeleteSave = (key) => {
    deleteSave(key);
    setSaves(getSaves());
  };

  const saveEntries = Object.entries(saves);

  if (showAuth) {
    return (
      <AuthScreen
        onSuccess={() => setShowAuth(false)}
        onSkip={() => setShowAuth(false)}
      />
    );
  }

  return (
    <div className="splash">
      <div className="splash-content">
        <div className="splash-icon">🏛️</div>
        <h1 className="splash-title">Симулятор Президента</h1>
        <p className="splash-subtitle">Управляй страной. Принимай законы. Побеждай на выборах.</p>

        {/* Блок пользователя */}
        {currentUser ? (
          <div className="splash-user">
            <span className="splash-user-avatar">{currentUser.avatar}</span>
            <div className="splash-user-info">
              <span className="splash-user-name">{currentUser.username}</span>
              <span className="splash-user-stats">
                Лучший: {currentUser.stats.bestMonth} мес. · Рейтинг: {currentUser.stats.bestApproval}%
              </span>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={logout}>Выйти</button>
          </div>
        ) : (
          <button className="btn btn-ghost btn-sm splash-login-btn" onClick={() => setShowAuth(true)}>
            👤 Войти / Зарегистрироваться
          </button>
        )}

        {/* Кнопки */}
        <div className="splash-buttons">
          <button className="btn btn-primary btn-xl" onClick={startTutorial}>
            📖 Обучение
          </button>
          <button className="btn btn-secondary btn-xl" onClick={() => newGame(difficulty)}>
            🚀 Новая игра
          </button>
          <button className="btn btn-ghost btn-xl" onClick={openSaves}>
            📂 Сохранения
          </button>
        </div>

        {/* Список сохранений */}
        {showSaves && (
          <div className="saves-panel">
            <div className="saves-header">
              <span>💾 Сохранения {currentUser ? `(${currentUser.username})` : '(гость)'}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowSaves(false)}>✕</button>
            </div>
            {saveEntries.length === 0 ? (
              <div style={{ padding: '16px', color: 'var(--dim)', textAlign: 'center', fontSize: '.85rem' }}>
                Нет сохранений
              </div>
            ) : (
              saveEntries.map(([key, slot]) => (
                <div key={key} className="save-slot">
                  <div className="save-slot-info">
                    <span className="save-slot-name">{slot.name}</span>
                    <span className="save-slot-meta">
                      Месяц {slot.month} · Рейтинг {slot.approval}% · Казна {slot.treasury}$ · {slot.date}
                    </span>
                  </div>
                  <div className="save-slot-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => handleLoadSave(slot)}>
                      Загрузить
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteSave(key)}>
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        <div className="splash-tips">
          <span>💡 Удерживайте рейтинг выше 20%</span>
          <span>💡 Стройте предприятия для дохода</span>
          <span>💡 Выборы каждые 12 месяцев</span>
        </div>
      </div>
    </div>
  );
}
