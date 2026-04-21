import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { StatBar } from '../StatBar';

export function MinistersTab() {
  const { gameState, fireMinister, hireMinister, selectedMinisterId, selectMinister } = useGameStore();
  const [toast, setToast] = useState(null);

  const showToast = (msg, type) => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleFire = () => {
    if (!selectedMinisterId) return showToast('Выберите министра', 'error');
    const res = fireMinister(selectedMinisterId);
    if (!res.ok) showToast(res.msg, 'error');
    else showToast('Министр уволен', 'success');
  };

  const handleHire = () => {
    const res = hireMinister();
    if (!res.ok) showToast(res.msg, 'error');
    else showToast('Новый министр нанят!', 'success');
  };

  const selected = gameState.ministers.find(m => m.id === selectedMinisterId);

  return (
    <div className="ministers-tab">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

      <div className="ministers-layout">
        {/* Список */}
        <div className="card">
          <h3 className="card-title">👥 Кабинет министров</h3>
          <div className="ministers-list">
            {gameState.ministers.map(m => {
              const isSelected = m.id === selectedMinisterId;
              const loyaltyColor = m.loyalty > 60 ? '#3498db' : m.loyalty > 30 ? '#f1c40f' : '#e74c3c';
              const compColor = m.competence > 60 ? '#2ecc71' : m.competence > 30 ? '#f1c40f' : '#e74c3c';
              return (
                <div
                  key={m.id}
                  className={`minister-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => selectMinister(isSelected ? null : m.id)}
                >
                  <div className="minister-avatar">{m.postIcon}</div>
                  <div className="minister-info">
                    <span className="minister-name">{m.name}</span>
                    <span className="minister-post">{m.postTitle}</span>
                  </div>
                  <div className="minister-bars">
                    <div className="minister-bar-row">
                      <span className="bar-label">Лояльность</span>
                      <StatBar value={m.loyalty} color={loyaltyColor} size="sm" />
                      <span className="bar-val" style={{ color: loyaltyColor }}>{m.loyalty}</span>
                    </div>
                    <div className="minister-bar-row">
                      <span className="bar-label">Компетенция</span>
                      <StatBar value={m.competence} color={compColor} size="sm" />
                      <span className="bar-val" style={{ color: compColor }}>{m.competence}</span>
                    </div>
                  </div>
                  {m.loyalty < 30 && <span className="minister-warning" title="Низкая лояльность — может воровать!">⚠️</span>}
                </div>
              );
            })}
          </div>
          <div className="minister-actions">
            <button className="btn btn-danger" onClick={handleFire} disabled={!selectedMinisterId}>
              ❌ Уволить (100$)
            </button>
            <button className="btn btn-primary" onClick={handleHire}>
              ➕ Нанять (200$)
            </button>
          </div>
        </div>

        {/* Детали */}
        <div className="card minister-detail-card">
          <h3 className="card-title">📋 Досье</h3>
          {!selected ? (
            <div className="empty-state">Выберите министра</div>
          ) : (
            <div className="minister-detail">
              <div className="detail-avatar">{selected.postIcon}</div>
              <div className="detail-name">{selected.name}</div>
              <div className="detail-post">{selected.postTitle}</div>

              <div className="detail-rows">
                <div className="detail-row">
                  <span>Лояльность</span>
                  <span style={{ color: selected.loyalty > 60 ? '#3498db' : selected.loyalty > 30 ? '#f1c40f' : '#e74c3c' }}>
                    {selected.loyalty}/100
                  </span>
                </div>
                <div className="detail-row">
                  <span>Компетенция</span>
                  <span style={{ color: selected.competence > 60 ? '#2ecc71' : selected.competence > 30 ? '#f1c40f' : '#e74c3c' }}>
                    {selected.competence}/100
                  </span>
                </div>
              </div>

              <div className="detail-assessment">
                {selected.competence > 70 ? '⭐ Высококвалифицированный специалист' :
                 selected.competence > 40 ? '👍 Средний уровень компетенции' :
                 '⚠️ Низкая компетенция — рассмотрите замену'}
              </div>
              {selected.loyalty < 30 && (
                <div className="detail-warning">
                  🚨 Низкая лояльность! Этот министр может растрачивать казённые деньги.
                </div>
              )}

              <div className="detail-advice">
                <strong>Совет:</strong>{' '}
                {selected.competence > 70
                  ? 'Держите этого министра — он повышает доходы предприятий.'
                  : selected.loyalty < 30
                  ? 'Рекомендуется уволить или повысить лояльность через законы.'
                  : 'Средний министр. Следите за его лояльностью.'}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
