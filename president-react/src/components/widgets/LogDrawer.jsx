import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';

export function LogDrawer() {
  const [open, setOpen] = useState(false);
  const log = useGameStore(s => s.gameState?.log || []);
  const unread = log.filter(e => e.type === 'bad').length;

  return (
    <>
      {/* Кнопка-триггер */}
      <button className={`log-drawer-btn ${open ? 'active' : ''}`} onClick={() => setOpen(o => !o)} title="Журнал событий">
        📋
        {unread > 0 && !open && <span className="log-drawer-badge">{Math.min(unread, 9)}</span>}
      </button>

      {/* Drawer */}
      {open && (
        <div className="log-drawer">
          <div className="log-drawer-header">
            <span>📋 Журнал событий</span>
            <button className="log-drawer-close" onClick={() => setOpen(false)}>✕</button>
          </div>
          <div className="log-drawer-body">
            {log.length === 0 && <div className="log-drawer-empty">Пока тихо...</div>}
            {log.map(entry => (
              <div key={entry.id} className={`log-drawer-entry log-${entry.type}`}>
                <span className="log-month">М{entry.month}</span>
                <span className="log-text">{entry.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
