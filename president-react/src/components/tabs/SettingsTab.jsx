import { useState } from 'react';
import { useSettingsStore, THEMES } from '../../store/useSettingsStore';
import { useAccountStore } from '../../store/useAccountStore';
import { AI_MODELS } from '../../services/aiAdvisor';

export function SettingsTab() {
  const { theme, setTheme, difficulty, setDifficulty, aiKey, setAiKey, aiModel, setAiModel } = useSettingsStore();
  const { currentUser, logout, exportJSON, importJSON } = useAccountStore();
  const [showKey, setShowKey]   = useState(false);
  const [keySaved, setKeySaved] = useState(false);
  const [ioMsg, setIoMsg]       = useState('');

  const handleSaveKey = (v) => {
    setAiKey(v);
    setKeySaved(true);
    setTimeout(() => setKeySaved(false), 2000);
  };

  const handleExport = () => {
    const json = exportJSON();
    if (!json) { setIoMsg('❌ Войдите в аккаунт'); setTimeout(() => setIoMsg(''), 3000); return; }
    const blob = new Blob([json], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `president_${currentUser.username}.json`; a.click();
    URL.revokeObjectURL(url);
    setIoMsg('✅ Файл скачан'); setTimeout(() => setIoMsg(''), 3000);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const res = importJSON(ev.target.result);
      setIoMsg(res.ok ? '✅ Импортировано' : `❌ ${res.msg}`);
      setTimeout(() => setIoMsg(''), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="settings-tab">

      {/* Аккаунт */}
      <div className="card settings-section">
        <h3 className="card-title">👤 Аккаунт</h3>
        {currentUser ? (
          <>
            <div className="account-info">
              <span className="account-avatar">{currentUser.avatar}</span>
              <div>
                <div className="account-name">{currentUser.username}</div>
                <div className="account-since">С {currentUser.createdAt}</div>
              </div>
              <button className="btn btn-danger btn-sm" style={{ marginLeft: 'auto' }} onClick={logout}>Выйти</button>
            </div>
            <div className="account-stats-grid">
              <div className="acc-stat"><span>{currentUser.stats.gamesPlayed}</span><small>игр сыграно</small></div>
              <div className="acc-stat"><span>{currentUser.stats.bestMonth}</span><small>лучший месяц</small></div>
              <div className="acc-stat"><span>{currentUser.stats.bestApproval}%</span><small>макс. рейтинг</small></div>
              <div className="acc-stat"><span>{currentUser.stats.totalLaws}</span><small>законов принято</small></div>
            </div>
            <div className="settings-io-row">
              <button className="btn btn-ghost btn-sm" onClick={handleExport}>⬇️ Экспорт JSON</button>
              <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer' }}>
                ⬆️ Импорт JSON
                <input type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
              </label>
              {ioMsg && <span className="io-msg">{ioMsg}</span>}
            </div>
          </>
        ) : (
          <div className="settings-no-account">
            <p>Вы не вошли в аккаунт.</p>
            <p style={{ fontSize: '.82rem', color: 'var(--dim)', marginTop: 4 }}>
              Войдите через кнопку на главном экране чтобы сохранять прогресс.
            </p>
          </div>
        )}
      </div>

      {/* Темы */}
      <div className="card settings-section">
        <h3 className="card-title">🎨 Цветовая тема</h3>
        <div className="themes-grid">
          {Object.entries(THEMES).map(([id, t]) => (
            <button
              key={id}
              className={`theme-btn ${theme === id ? 'active' : ''}`}
              onClick={() => setTheme(id)}
            >
              <div className="theme-preview">
                <div className="tp-bg" style={{ background: t.bg }}>
                  <div className="tp-card" style={{ background: t.bg2, borderColor: t.border }}>
                    <div className="tp-accent" style={{ background: t.accent }} />
                    <div className="tp-green"  style={{ background: t.green }} />
                    <div className="tp-red"    style={{ background: t.red }} />
                  </div>
                </div>
              </div>
              <span className="theme-name">{t.name}</span>
              {theme === id && <span className="theme-check">✓</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Сложность */}
      <div className="card settings-section">
        <h3 className="card-title">⚙️ Сложность (для новой игры)</h3>
        <div className="difficulty-btns">
          {[
            ['easy',   '🟢 Лёгкая',    'Больше денег, меньше событий'],
            ['normal', '🟡 Нормальная', 'Стандартный баланс'],
            ['hard',   '🔴 Сложная',    'Мало денег, частые кризисы'],
          ].map(([id, label, hint]) => (
            <button key={id} className={`diff-btn ${difficulty === id ? 'active' : ''}`} onClick={() => setDifficulty(id)}>
              <span className="diff-label">{label}</span>
              <span className="diff-hint">{hint}</span>
            </button>
          ))}
        </div>
      </div>

      {/* AI советник */}
      <div className="card settings-section">
        <h3 className="card-title">🤖 AI Советник (OpenRouter)</h3>
        <p className="settings-hint">
          Получите бесплатный API ключ на{' '}
          <a href="https://openrouter.ai" target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
            openrouter.ai
          </a>
        </p>
        <div className="ai-key-row">
          <input
            type={showKey ? 'text' : 'password'}
            className="ai-key-input"
            placeholder="sk-or-..."
            value={aiKey}
            onChange={e => handleSaveKey(e.target.value)}
          />
          <button className="btn btn-ghost btn-sm" onClick={() => setShowKey(s => !s)}>
            {showKey ? '🙈' : '👁️'}
          </button>
          {keySaved && <span style={{ color: 'var(--green)', fontSize: '.8rem' }}>✓ Сохранено</span>}
        </div>
        <div className="ai-model-row">
          <label className="settings-label">Модель:</label>
          <select className="ai-model-select" value={aiModel} onChange={e => setAiModel(e.target.value)}>
            {AI_MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
      </div>

    </div>
  );
}
