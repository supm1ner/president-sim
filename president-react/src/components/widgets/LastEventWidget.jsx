import { useGameStore } from '../../store/useGameStore';

const TYPE_CONFIG = {
  good:    { bg: 'rgba(46,204,113,.12)',  border: 'rgba(46,204,113,.35)',  icon: '✅', label: 'Хорошие новости' },
  bad:     { bg: 'rgba(231,76,60,.12)',   border: 'rgba(231,76,60,.35)',   icon: '🚨', label: 'Плохие новости' },
  neutral: { bg: 'rgba(149,165,166,.08)', border: 'rgba(149,165,166,.2)',  icon: '📰', label: 'Новости' },
};

export function LastEventWidget() {
  const gs = useGameStore(s => s.gameState);
  const lastEvent = gs?.lastEvent;

  const cfg = TYPE_CONFIG[lastEvent?.type] || TYPE_CONFIG.neutral;

  return (
    <div className="card last-event-widget" style={lastEvent ? { borderColor: cfg.border, background: cfg.bg } : {}}>
      <h3 className="card-title">📰 Последнее событие</h3>
      {!lastEvent ? (
        <div className="last-event-empty">
          <span>🌤️</span>
          <span>Пока всё спокойно</span>
          <span className="last-event-hint">События происходят каждый месяц</span>
        </div>
      ) : (
        <div className="last-event-body">
          <div className="last-event-header">
            <span className="last-event-icon">{cfg.icon}</span>
            <span className="last-event-name">{lastEvent.name}</span>
          </div>
          <p className="last-event-desc">{lastEvent.desc}</p>
        </div>
      )}
    </div>
  );
}
