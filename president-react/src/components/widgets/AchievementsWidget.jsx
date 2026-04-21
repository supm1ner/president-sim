import { useGameStore } from '../../store/useGameStore';
import { ACHIEVEMENTS } from '../../data/achievements';

export function AchievementsWidget() {
  const gs = useGameStore(s => s.gameState);
  if (!gs) return null;

  const unlocked = gs.achievements || [];
  const total = ACHIEVEMENTS.length;

  return (
    <div className="card achievements-widget">
      <h3 className="card-title">
        🏆 Достижения
        <span className="card-title-meta">{unlocked.length}/{total}</span>
      </h3>
      <div className="ach-progress-bar">
        <div className="ach-progress-fill" style={{ width: `${(unlocked.length / total) * 100}%` }} />
      </div>
      <div className="ach-grid">
        {ACHIEVEMENTS.map(ach => {
          const done = unlocked.includes(ach.id);
          return (
            <div key={ach.id} className={`ach-item ${done ? 'done' : 'locked'}`} title={ach.desc}>
              <span className="ach-icon">{done ? ach.icon : '🔒'}</span>
              <span className="ach-name">{ach.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
