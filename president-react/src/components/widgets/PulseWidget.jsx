import { useGameStore } from '../../store/useGameStore';

// Мини-спарклайн из символов
function Sparkline({ data, color }) {
  if (!data || data.length < 2) return <span style={{ color: 'var(--dim)', fontSize: '.75rem' }}>нет данных</span>;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const bars = ['▁','▂','▃','▄','▅','▆','▇','█'];
  return (
    <span style={{ color, fontFamily: 'monospace', letterSpacing: 1, fontSize: '1rem' }}>
      {data.map((v, i) => {
        const idx = Math.round(((v - min) / range) * (bars.length - 1));
        return <span key={i}>{bars[idx]}</span>;
      })}
    </span>
  );
}

function TrendArrow({ current, prev }) {
  if (prev == null) return null;
  const diff = current - prev;
  if (Math.abs(diff) < 1) return <span style={{ color: 'var(--dim)' }}>→</span>;
  return diff > 0
    ? <span style={{ color: 'var(--green)' }}>↑{diff > 0 ? '+' : ''}{Math.round(diff)}</span>
    : <span style={{ color: 'var(--red)' }}>↓{Math.round(diff)}</span>;
}

export function PulseWidget() {
  const gs = useGameStore(s => s.gameState);
  if (!gs) return null;

  const trends = gs.trends || [];
  const prev = trends.length >= 2 ? trends[trends.length - 2] : null;

  const rows = [
    { label: 'Экономика', key: 'economy',    color: '#2ecc71', icon: '📈' },
    { label: 'Рейтинг',   key: 'approval',   color: '#3498db', icon: '📊' },
    { label: 'Оппозиция', key: 'opposition', color: '#e74c3c', icon: '⚔️' },
  ];

  return (
    <div className="card pulse-widget">
      <h3 className="card-title">📡 Пульс страны</h3>
      <div className="pulse-rows">
        {rows.map(r => (
          <div key={r.key} className="pulse-row">
            <span className="pulse-icon">{r.icon}</span>
            <span className="pulse-label">{r.label}</span>
            <Sparkline data={trends.map(t => t[r.key])} color={r.color} />
            <TrendArrow current={gs[r.key]} prev={prev?.[r.key]} />
            <span className="pulse-val" style={{ color: r.color }}>{gs[r.key]}</span>
          </div>
        ))}
      </div>
      {trends.length < 2 && (
        <div className="pulse-hint">Данные появятся после первого месяца</div>
      )}
    </div>
  );
}
