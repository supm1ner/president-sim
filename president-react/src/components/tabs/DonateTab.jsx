import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';

const PACKS = [
  { id: 'starter',  icon: '🌱', name: 'Стартовый',   price: '99₽',  bonus: '+500$ в казну',         desc: 'Небольшой старт для новичка',         apply: gs => ({ ...gs, treasury: gs.treasury + 500 }) },
  { id: 'boost',    icon: '⚡', name: 'Буст',         price: '299₽', bonus: '+2000$ + рейтинг +10',  desc: 'Хороший толчок в середине игры',      apply: gs => ({ ...gs, treasury: gs.treasury + 2000, approval: Math.min(100, gs.approval + 10) }) },
  { id: 'minister', icon: '👑', name: 'Элитный кабинет', price: '499₽', bonus: 'Все министры лояльность 90', desc: 'Преданная команда профессионалов', apply: gs => ({ ...gs, ministers: gs.ministers.map(m => ({ ...m, loyalty: 90, competence: Math.max(m.competence, 75) })) }) },
  { id: 'empire',   icon: '🏰', name: 'Империя',      price: '999₽', bonus: '+5000$ + экономика +20', desc: 'Для настоящих лидеров',               apply: gs => ({ ...gs, treasury: gs.treasury + 5000, economy: Math.min(100, gs.economy + 20) }) },
];

const COSMETICS = [
  { id: 'flag_gold',   icon: '🏅', name: 'Золотой флаг',    price: '149₽', desc: 'Золотая рамка вокруг аватара' },
  { id: 'title_great', icon: '⭐', name: 'Титул "Великий"', price: '199₽', desc: 'Отображается рядом с именем' },
  { id: 'theme_royal', icon: '👑', name: 'Королевская тема', price: '249₽', desc: 'Эксклюзивная цветовая схема' },
];

export function DonateTab() {
  const { gameState, addLog } = useGameStore();
  const [bought, setBought] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Демо-покупка (без реального платежа)
  const handleBuy = (pack) => {
    if (bought.includes(pack.id)) return;
    if (!gameState) { showToast('Сначала начните игру!', 'error'); return; }
    // В реальном проекте здесь был бы платёжный шлюз
    showToast(`✅ ${pack.name} активирован! (демо-режим)`, 'success');
    setBought(b => [...b, pack.id]);
    addLog(`🎁 Активирован пакет: ${pack.icon} ${pack.name}`, 'good');
  };

  return (
    <div className="donate-tab">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

      <div className="donate-header">
        <h2 className="donate-title">💎 Поддержать игру</h2>
        <p className="donate-subtitle">Все покупки дают игровые бонусы и помогают развитию проекта</p>
        <div className="donate-demo-notice">⚠️ Демо-режим: покупки применяются без реального платежа</div>
      </div>

      <div className="donate-section">
        <h3 className="donate-section-title">🎮 Игровые пакеты</h3>
        <div className="donate-packs">
          {PACKS.map(pack => (
            <div key={pack.id} className={`donate-card ${bought.includes(pack.id) ? 'bought' : ''}`}>
              <div className="donate-card-icon">{pack.icon}</div>
              <div className="donate-card-name">{pack.name}</div>
              <div className="donate-card-bonus">{pack.bonus}</div>
              <div className="donate-card-desc">{pack.desc}</div>
              <div className="donate-card-price">{pack.price}</div>
              <button
                className={`btn ${bought.includes(pack.id) ? 'btn-ghost' : 'btn-primary'}`}
                onClick={() => handleBuy(pack)}
                disabled={bought.includes(pack.id)}
              >
                {bought.includes(pack.id) ? '✅ Куплено' : 'Купить'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="donate-section">
        <h3 className="donate-section-title">✨ Косметика</h3>
        <div className="donate-cosmetics">
          {COSMETICS.map(item => (
            <div key={item.id} className={`donate-cosmetic ${bought.includes(item.id) ? 'bought' : ''}`}>
              <span className="dc-icon">{item.icon}</span>
              <div className="dc-info">
                <span className="dc-name">{item.name}</span>
                <span className="dc-desc">{item.desc}</span>
              </div>
              <span className="dc-price">{item.price}</span>
              <button className={`btn btn-sm ${bought.includes(item.id) ? 'btn-ghost' : 'btn-accent'}`} onClick={() => handleBuy(item)} disabled={bought.includes(item.id)}>
                {bought.includes(item.id) ? '✅' : 'Купить'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="donate-support">
        <h3>❤️ Прямая поддержка</h3>
        <p>Если хотите поддержать разработчика напрямую:</p>
        <div className="donate-links">
          <a href="#" className="donate-link">☕ Купить кофе</a>
          <a href="#" className="donate-link">💳 Boosty</a>
          <a href="#" className="donate-link">🎮 Patreon</a>
        </div>
      </div>
    </div>
  );
}
