import { useEffect, useState, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';

// Показывает стек всплывающих уведомлений о событиях
export function EventToast() {
  const log = useGameStore(s => s.gameState?.log);
  const [toasts, setToasts] = useState([]);
  const prevLenRef = useRef(0);

  useEffect(() => {
    if (!log) return;
    const newCount = log.length - prevLenRef.current;
    if (newCount <= 0) { prevLenRef.current = log.length; return; }

    // Берём только новые записи (они в начале массива)
    const newEntries = log.slice(0, newCount).filter(e => e.type !== 'neutral' || e.text.startsWith('🌍') || e.text.startsWith('🚨') || e.text.startsWith('💸'));
    prevLenRef.current = log.length;

    if (!newEntries.length) return;

    const newToasts = newEntries.map(e => ({ ...e, visible: true }));
    setToasts(prev => [...newToasts, ...prev].slice(0, 4));

    // Убираем через 4 секунды
    newToasts.forEach(t => {
      setTimeout(() => {
        setToasts(prev => prev.filter(x => x.id !== t.id));
      }, 4000);
    });
  }, [log?.length]);

  if (!toasts.length) return null;

  return (
    <div className="event-toasts">
      {toasts.map(t => (
        <div key={t.id} className={`event-toast event-toast-${t.type}`}>
          <span className="event-toast-text">{t.text}</span>
          <button className="event-toast-close" onClick={() => setToasts(p => p.filter(x => x.id !== t.id))}>✕</button>
        </div>
      ))}
    </div>
  );
}
