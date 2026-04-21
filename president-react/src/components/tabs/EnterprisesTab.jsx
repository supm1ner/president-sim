import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { ENTERPRISES } from '../../data/enterprises';

export function EnterprisesTab() {
  const { gameState, buildEnterprise } = useGameStore();
  const [toast, setToast] = useState(null);
  const [selected, setSelected] = useState(null);

  const builtCounts = gameState.builtEnterprises.reduce(
    (acc, id) => ({ ...acc, [id]: (acc[id] || 0) + 1 }), {}
  );

  const avgComp = gameState.ministers.length
    ? Math.round(gameState.ministers.reduce((a, m) => a + m.competence, 0) / gameState.ministers.length)
    : 50;
  const bonus = 1 + (avgComp - 50) / 100;

  const handleBuild = (id) => {
    const res = buildEnterprise(id);
    if (!res.ok) {
      setToast({ msg: res.msg, type: 'error' });
    } else {
      setToast({ msg: 'Предприятие построено!', type: 'success' });
    }
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="enterprises-tab">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

      <div className="enterprises-layout">
        {/* Строительство */}
        <div className="card">
          <h3 className="card-title">🏗️ Доступные для строительства</h3>
          <div className="ent-bonus-hint">
            💡 Средняя компетенция министров: <strong>{avgComp}</strong> → бонус к доходу: <strong>{bonus >= 1 ? '+' : ''}{Math.round((bonus - 1) * 100)}%</strong>
          </div>
          <div className="ent-build-list">
            {ENTERPRISES.map(ent => {
              const realIncome = Math.floor(ent.income * bonus);
              const profit = realIncome - ent.upkeep;
              const payback = Math.ceil(ent.cost / Math.max(1, profit));
              const isSelected = selected === ent.id;
              return (
                <div
                  key={ent.id}
                  className={`ent-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelected(isSelected ? null : ent.id)}
                >
                  <div className="ent-card-header">
                    <span className="ent-icon">{ent.icon}</span>
                    <div className="ent-card-info">
                      <span className="ent-name">{ent.name}</span>
                      <span className="ent-desc">{ent.desc}</span>
                    </div>
                    {builtCounts[ent.id] && (
                      <span className="ent-built-badge">×{builtCounts[ent.id]}</span>
                    )}
                  </div>
                  <div className="ent-card-stats">
                    <span className="ent-stat cost">🏗️ {ent.cost}$</span>
                    <span className="ent-stat income">+{realIncome}$/мес</span>
                    <span className="ent-stat upkeep">-{ent.upkeep}$/мес</span>
                    <span className={`ent-stat profit ${profit >= 0 ? 'pos' : 'neg'}`}>={profit}$/мес</span>
                    <span className="ent-stat payback">⏱ {payback} мес</span>
                  </div>
                  {isSelected && (
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={gameState.treasury < ent.cost}
                      onClick={e => { e.stopPropagation(); handleBuild(ent.id); }}
                    >
                      {gameState.treasury < ent.cost ? `Нужно ещё ${ent.cost - gameState.treasury}$` : `🏗️ Построить за ${ent.cost}$`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Построенные */}
        <div className="card">
          <h3 className="card-title">🏭 Построенные предприятия</h3>
          {Object.keys(builtCounts).length === 0 ? (
            <div className="empty-state">Нет построенных предприятий</div>
          ) : (
            <>
              <div className="built-list">
                {Object.entries(builtCounts).map(([id, count]) => {
                  const ent = ENTERPRISES.find(e => e.id === id);
                  if (!ent) return null;
                  const realIncome = Math.floor(ent.income * bonus) * count;
                  const upkeep = ent.upkeep * count;
                  return (
                    <div key={id} className="built-item">
                      <span className="built-icon">{ent.icon}</span>
                      <div className="built-info">
                        <span className="built-name">{ent.name}{count > 1 ? ` ×${count}` : ''}</span>
                        <div className="built-stats">
                          <span className="pos">+{realIncome}$</span>
                          <span className="neg">-{upkeep}$</span>
                          <span className={realIncome - upkeep >= 0 ? 'pos' : 'neg'}>={realIncome - upkeep}$/мес</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="built-total">
                {(() => {
                  const totalIn = gameState.builtEnterprises.reduce((s, id) => {
                    const e = ENTERPRISES.find(x => x.id === id);
                    return s + (e ? Math.floor(e.income * bonus) : 0);
                  }, 0);
                  const totalUp = gameState.builtEnterprises.reduce((s, id) => {
                    const e = ENTERPRISES.find(x => x.id === id);
                    return s + (e ? e.upkeep : 0);
                  }, 0);
                  return <>
                    <span>Итого в месяц:</span>
                    <span className={totalIn - totalUp >= 0 ? 'pos' : 'neg'}>
                      {totalIn - totalUp >= 0 ? '+' : ''}{totalIn - totalUp}$
                    </span>
                  </>;
                })()}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
