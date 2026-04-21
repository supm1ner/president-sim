import { useGameStore } from '../../store/useGameStore';

export function MinistersAlertWidget() {
  const gs = useGameStore(s => s.gameState);
  const setTab = useGameStore(s => s.setTab);
  if (!gs) return null;

  const risky = gs.ministers.filter(m => m.loyalty < 30);
  const mediocre = gs.ministers.filter(m => m.loyalty >= 30 && m.loyalty < 50);
  const total = gs.ministers.length;

  const avgComp = total
    ? Math.round(gs.ministers.reduce((a, m) => a + m.competence, 0) / total)
    : 0;

  return (
    <div className="card ministers-alert-widget">
      <h3 className="card-title">
        👥 Кабинет
        {risky.length > 0 && <span className="alert-badge">{risky.length} ⚠️</span>}
      </h3>

      <div className="ministers-alert-stats">
        <div className="ma-stat">
          <span className="ma-stat-val">{total}</span>
          <span className="ma-stat-label">министров</span>
        </div>
        <div className="ma-stat">
          <span className="ma-stat-val" style={{ color: avgComp > 60 ? 'var(--green)' : avgComp > 40 ? 'var(--accent)' : 'var(--red)' }}>{avgComp}</span>
          <span className="ma-stat-label">ср. компетенция</span>
        </div>
        <div className="ma-stat">
          <span className="ma-stat-val" style={{ color: risky.length > 0 ? 'var(--red)' : 'var(--green)' }}>{risky.length}</span>
          <span className="ma-stat-label">нелояльных</span>
        </div>
      </div>

      {risky.length > 0 && (
        <div className="ministers-alert-list">
          {risky.map(m => (
            <div key={m.id} className="minister-alert-item danger">
              <span>{m.postIcon} {m.name}</span>
              <span className="ma-loyalty" style={{ color: 'var(--red)' }}>лояльность {m.loyalty}</span>
              <span className="ma-risk">💸 риск кражи</span>
            </div>
          ))}
        </div>
      )}

      {mediocre.length > 0 && risky.length === 0 && (
        <div className="ministers-alert-list">
          {mediocre.slice(0, 2).map(m => (
            <div key={m.id} className="minister-alert-item warning">
              <span>{m.postIcon} {m.name}</span>
              <span className="ma-loyalty" style={{ color: 'var(--accent)' }}>лояльность {m.loyalty}</span>
            </div>
          ))}
        </div>
      )}

      {risky.length === 0 && mediocre.length === 0 && (
        <div className="ma-all-good">✅ Все министры лояльны</div>
      )}

      <button className="btn btn-ghost btn-sm ma-link" onClick={() => setTab('ministers')}>
        Управлять →
      </button>
    </div>
  );
}
