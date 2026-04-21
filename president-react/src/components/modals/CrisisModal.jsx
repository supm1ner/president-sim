import { useGameStore } from '../../store/useGameStore';
import { Modal, ModalHeader } from '../Modal';

export function CrisisModal() {
  const { gameState, resolveCrisis } = useGameStore();
  const crisis = gameState?.activeCrisis;
  if (!crisis) return null;

  return (
    <Modal width={520}>
      <ModalHeader title={crisis.title} />
      <div className="crisis-body">
        <p className="crisis-desc">{crisis.desc}</p>
        <div className="crisis-options">
          {crisis.options.map((opt, i) => (
            <button
              key={i}
              className={`crisis-option ${gameState.treasury < opt.cost ? 'disabled' : ''}`}
              onClick={() => resolveCrisis(i)}
              disabled={gameState.treasury < opt.cost}
            >
              <div className="crisis-opt-top">
                <span className="crisis-opt-label">{opt.label}</span>
                {opt.cost > 0 && <span className="crisis-opt-cost">💰 {opt.cost}$</span>}
                {opt.cost === 0 && <span className="crisis-opt-free">Бесплатно</span>}
              </div>
              <p className="crisis-opt-desc">{opt.desc}</p>
              <div className="crisis-opt-effects">
                {opt.eco !== 0 && <span className={opt.eco > 0 ? 'pos' : 'neg'}>📈 {opt.eco > 0 ? '+' : ''}{opt.eco}</span>}
                {opt.app !== 0 && <span className={opt.app > 0 ? 'pos' : 'neg'}>📊 {opt.app > 0 ? '+' : ''}{opt.app}</span>}
                {opt.opp !== 0 && <span className={opt.opp < 0 ? 'pos' : 'neg'}>⚔️ {opt.opp > 0 ? '+' : ''}{opt.opp}</span>}
              </div>
              {gameState.treasury < opt.cost && (
                <div className="crisis-opt-warn">Нужно ещё {opt.cost - gameState.treasury}$</div>
              )}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
