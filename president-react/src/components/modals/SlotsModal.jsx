import { useState, useRef } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Modal, ModalHeader } from '../Modal';

const SYMBOLS = ['🍒','🍋','🍊','⭐','💎','🔔'];
const VALUES  = { '🍒': 2, '🍋': 3, '🍊': 4, '⭐': 10, '💎': 20, '🔔': 5 };

export function SlotsModal({ onClose }) {
  const { gameState, spinSlots } = useGameStore();
  const [reels, setReels] = useState(['🍒','🍒','🍒']);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [bet, setBet] = useState(50);
  const spinRef = useRef(false);

  const handleSpin = async () => {
    if (spinRef.current) return;
    if (bet < 10) return;
    spinRef.current = true;
    setSpinning(true);
    setResult(null);

    // Анимация
    for (let i = 0; i < 18; i++) {
      setReels([0,1,2].map(() => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]));
      await sleep(55);
    }

    const res = spinSlots(bet);
    if (!res.ok) {
      setResult({ msg: res.msg, win: false });
      setSpinning(false);
      spinRef.current = false;
      return;
    }

    setReels(res.result);
    if (res.win > 0) {
      setResult({ msg: res.win >= bet * 5 ? `🎉 ДЖЕКПОТ! +${res.win}$` : `✨ Выигрыш: +${res.win}$`, win: true });
    } else {
      setResult({ msg: `😔 Не повезло. -${res.bet}$`, win: false });
    }
    setSpinning(false);
    spinRef.current = false;
  };

  return (
    <Modal onClose={onClose} width={420}>
      <ModalHeader title="🎰 Слот-машина" onClose={onClose} />
      <div className="slots-body">
        <div className="slots-balance">Казна: <strong>{gameState.treasury}$</strong></div>
        <div className="slots-reels">
          {reels.map((s, i) => (
            <div key={i} className={`reel ${spinning ? 'spinning' : ''}`}>{s}</div>
          ))}
        </div>
        {result && (
          <div className={`slots-result ${result.win ? 'win' : 'lose'}`}>{result.msg}</div>
        )}
        <div className="slots-controls">
          <label className="slots-bet-label">
            Ставка:
            <input
              type="number"
              className="slots-bet-input"
              value={bet}
              min={10}
              max={Math.min(500, gameState.treasury)}
              step={10}
              onChange={e => setBet(Number(e.target.value))}
            />
          </label>
          <button className="btn btn-primary" onClick={handleSpin} disabled={spinning || bet > gameState.treasury}>
            {spinning ? '⏳ Крутится...' : '🎲 Крутить!'}
          </button>
        </div>
        <div className="slots-legend">
          {Object.entries(VALUES).map(([sym, val]) => (
            <span key={sym}>{sym}×{val}</span>
          ))}
        </div>
      </div>
    </Modal>
  );
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
