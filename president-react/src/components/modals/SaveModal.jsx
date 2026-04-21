import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { useAccountStore } from '../../store/useAccountStore';
import { Modal, ModalHeader } from '../Modal';

export function SaveModal({ onClose }) {
  const { gameState, loadGameState } = useGameStore();
  const { saveGame, getSaves, deleteSave, currentUser, exportJSON, importJSON } = useAccountStore();
  const [saveName, setSaveName] = useState(`Месяц ${gameState?.month || 1}`);
  const [saves, setSaves]       = useState(() => getSaves());
  const [toast, setToast]       = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const refresh = () => setSaves(getSaves());

  const handleSave = () => {
    if (!gameState) return;
    const key = saveName.trim() || `Месяц ${gameState.month}`;
    const ok = saveGame(key, gameState);
    if (ok) { showToast(`Сохранено: "${key}"`); refresh(); }
    else showToast('Ошибка сохранения', 'error');
  };

  const handleLoad = (slot) => {
    loadGameState(slot.state);
    onClose();
  };

  const handleDelete = (key) => {
    deleteSave(key);
    refresh();
  };

  const handleExport = () => {
    const json = exportJSON();
    if (!json) { showToast('Войдите в аккаунт для экспорта', 'error'); return; }
    const blob = new Blob([json], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `president_${currentUser?.username || 'save'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Файл скачан');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const res = importJSON(ev.target.result);
      if (res.ok) { showToast('Данные импортированы'); refresh(); }
      else showToast(res.msg, 'error');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const saveEntries = Object.entries(saves);

  return (
    <Modal onClose={onClose} width={480}>
      <ModalHeader title="💾 Сохранения" onClose={onClose} />
      <div className="save-modal-body">
        {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

        {/* Сохранить */}
        <div className="save-section">
          <div className="save-section-title">Сохранить текущую игру</div>
          <div className="save-new-row">
            <input
              className="save-name-input"
              value={saveName}
              onChange={e => setSaveName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSave()}
              placeholder="Название сохранения"
            />
            <button className="btn btn-primary" onClick={handleSave}>💾</button>
          </div>
          {!currentUser && (
            <div className="save-guest-warn">
              ⚠️ Вы играете как гость. Войдите в аккаунт чтобы сохранения не потерялись.
            </div>
          )}
        </div>

        {/* Список сохранений */}
        <div className="save-section">
          <div className="save-section-title">
            Сохранения {currentUser ? `(${currentUser.username})` : '(гость)'}
            <span className="save-count">{saveEntries.length}</span>
          </div>
          {saveEntries.length === 0 ? (
            <div className="empty-state" style={{ padding: '16px 0' }}>Нет сохранений</div>
          ) : (
            <div className="save-list-scroll">
              {saveEntries.map(([key, slot]) => (
                <div key={key} className="save-slot">
                  <div className="save-slot-info">
                    <span className="save-slot-name">{slot.name}</span>
                    <span className="save-slot-meta">
                      Месяц {slot.month} · Рейтинг {slot.approval}% · Казна {slot.treasury}$
                    </span>
                    <span className="save-slot-date">{slot.date}</span>
                  </div>
                  <div className="save-slot-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => handleLoad(slot)}>📂</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(key)}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Экспорт / импорт */}
        <div className="save-section save-io">
          <button className="btn btn-ghost btn-sm" onClick={handleExport} disabled={!currentUser}>
            ⬇️ Экспорт JSON
          </button>
          <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer' }}>
            ⬆️ Импорт JSON
            <input type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
          </label>
        </div>
      </div>
    </Modal>
  );
}
