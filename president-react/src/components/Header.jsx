import { useGameStore } from '../store/useGameStore';
import { StatBar } from './StatBar';

export function Header({ timeLeft, timerUrgent }) {
  const gs = useGameStore(s => s.gameState);
  if (!gs) return null;

  const stats = [
    { label: 'Месяц', value: gs.month, icon: '📅', display: gs.month, color: '#f1c40f', noBar: true },
    { label: 'Казна', value: gs.treasury, icon: '💰', display: `${gs.treasury}$`, color: gs.treasury < 200 ? '#e74c3c' : '#f1c40f', noBar: true },
    { label: 'Экономика', value: gs.economy, icon: '📈', display: gs.economy, color: gs.economy > 60 ? '#2ecc71' : gs.economy > 30 ? '#f1c40f' : '#e74c3c' },
    { label: 'Рейтинг', value: gs.approval, icon: '📊', display: gs.approval, color: gs.approval > 60 ? '#3498db' : gs.approval > 30 ? '#f1c40f' : '#e74c3c' },
    { label: 'Оппозиция', value: gs.opposition, icon: '⚔️', display: gs.opposition, color: '#e74c3c' },
  ];

  return (
    <header className="header">
      <div className="header-brand">🏛️ Симулятор Президента</div>
      <div className="header-stats">
        {stats.map(s => (
          <div key={s.label} className="stat-chip">
            <span className="stat-chip-icon">{s.icon}</span>
            <div className="stat-chip-body">
              <span className="stat-chip-label">{s.label}</span>
              {!s.noBar && <StatBar value={s.value} color={s.color} size="sm" />}
            </div>
            <span className="stat-chip-value" style={{ color: s.color }}>{s.display}</span>
          </div>
        ))}
        <div className={`stat-chip timer-chip ${timerUrgent ? 'urgent' : ''}`}>
          <span className="stat-chip-icon">⏳</span>
          <div className="stat-chip-body">
            <span className="stat-chip-label">До конца месяца</span>
          </div>
          <span className="stat-chip-value timer-val">{formatTime(timeLeft)}</span>
        </div>
      </div>
    </header>
  );
}

function formatTime(s) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
