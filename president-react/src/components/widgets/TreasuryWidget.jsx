import { useGameStore } from '../../store/useGameStore';
import { ENTERPRISES } from '../../data/enterprises';
import { LAWS } from '../../data/laws';

export function TreasuryWidget() {
  const gs = useGameStore(s => s.gameState);
  const setTab = useGameStore(s => s.setTab);
  if (!gs) return null;

  const avgComp = gs.ministers.length
    ? gs.ministers.reduce((a, m) => a + m.competence, 0) / gs.ministers.length
    : 50;
  const bonus = 1 + (avgComp - 50) / 100;

  const entIncome = gs.builtEnterprises.reduce((s, id) => {
    const e = ENTERPRISES.find(x => x.id === id);
    return s + (e ? Math.floor(e.income * bonus) : 0);
  }, 0);
  const entUpkeep = gs.builtEnterprises.reduce((s, id) => {
    const e = ENTERPRISES.find(x => x.id === id);
    return s + (e ? e.upkeep : 0);
  }, 0);
  const lawCost = 20 + gs.adoptedLaws.length * 5;
  const netPerMonth = entIncome - entUpkeep - lawCost;

  const treasuryColor = gs.treasury < 200 ? 'var(--red)' : gs.treasury < 500 ? 'var(--accent)' : 'var(--green)';
  const monthsLeft = netPerMonth < 0 ? Math.floor(gs.treasury / Math.abs(netPerMonth)) : null;

  return (
    <div className="card treasury-widget">
      <h3 className="card-title">💰 Казна</h3>

      <div className="treasury-main">
        <span className="treasury-amount" style={{ color: treasuryColor }}>{gs.treasury.toLocaleString()}$</span>
        <span className={`treasury-flow ${netPerMonth >= 0 ? 'pos' : 'neg'}`}>
          {netPerMonth >= 0 ? '+' : ''}{netPerMonth}$/мес
        </span>
      </div>

      <div className="treasury-breakdown">
        <div className="tb-row">
          <span>🏭 Предприятия</span>
          <span className="pos">+{entIncome}$</span>
        </div>
        <div className="tb-row">
          <span>🔧 Обслуживание</span>
          <span className="neg">-{entUpkeep}$</span>
        </div>
        <div className="tb-row">
          <span>📜 Законы ({gs.adoptedLaws.length})</span>
          <span className="neg">-{lawCost}$</span>
        </div>
      </div>

      {monthsLeft !== null && monthsLeft <= 6 && (
        <div className="treasury-warning">
          ⚠️ Казна иссякнет через ~{monthsLeft} мес.
        </div>
      )}

      {gs.builtEnterprises.length === 0 && (
        <button className="btn btn-primary btn-sm" style={{ marginTop: 10, width: '100%', justifyContent: 'center' }} onClick={() => setTab('enterprises')}>
          🏗️ Построить предприятие
        </button>
      )}
    </div>
  );
}
