import { useGameStore } from '../store/useGameStore';

export function GameOver() {
  const { gameOverReason, newGame, gameState } = useGameStore();
  const gs = gameState;

  return (
    <div className="gameover-screen">
      <div className="gameover-card">
        <div className="gameover-icon">💀</div>
        <h2 className="gameover-title">Игра окончена</h2>
        <p className="gameover-reason">{gameOverReason}</p>

        {gs && (
          <div className="gameover-stats">
            <div className="go-stat"><span>Месяцев у власти</span><strong>{gs.month - 1}</strong></div>
            <div className="go-stat"><span>Принято законов</span><strong>{gs.adoptedLaws.length}</strong></div>
            <div className="go-stat"><span>Предприятий</span><strong>{gs.builtEnterprises.length}</strong></div>
            <div className="go-stat"><span>Последний рейтинг</span><strong>{gs.approval}%</strong></div>
          </div>
        )}

        <button className="btn btn-primary btn-xl" onClick={newGame}>
          🔄 Начать заново
        </button>
      </div>
    </div>
  );
}
