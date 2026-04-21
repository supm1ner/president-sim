import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Modal, ModalHeader } from '../Modal';

const TACTICS = [
  { id: 'Логика',    icon: '🧠', beats: 'Агрессия' },
  { id: 'Агрессия',  icon: '⚔️', beats: 'Популизм' },
  { id: 'Популизм',  icon: '🗣️', beats: 'Логика' },
];

const MAX_ROUNDS = 3;

export function DebateModal({ onClose, isElection = false }) {
  const { applyDebateResult, setGameOver } = useGameStore();
  const [round, setRound] = useState(1);
  const [playerScore, setPlayerScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [roundResult, setRoundResult] = useState(null);
  const [disabled, setDisabled] = useState(false);
  const [finished, setFinished] = useState(false);
  const [finalWon, setFinalWon] = useState(false);

  const playRound = (tacticId) => {
    if (disabled) return;
    setDisabled(true);

    const oppTactic = TACTICS[Math.floor(Math.random() * TACTICS.length)];
    const playerTactic = TACTICS.find(t => t.id === tacticId);
    let winner = 'draw';
    if (playerTactic.beats === oppTactic.id) winner = 'player';
    else if (oppTactic.beats === playerTactic.id) winner = 'opponent';

    const newPlayerScore = playerScore + (winner === 'player' ? 1 : 0);
    const newOppScore = oppScore + (winner === 'opponent' ? 1 : 0);
    setPlayerScore(newPlayerScore);
    setOppScore(newOppScore);
    setRoundResult({ playerTactic, oppTactic, winner });

    setTimeout(() => {
      if (round >= MAX_ROUNDS) {
        const won = newPlayerScore > newOppScore;
        setFinalWon(won);
        setFinished(true);
        applyDebateResult(won);
      } else {
        setRound(r => r + 1);
        setRoundResult(null);
        setDisabled(false);
      }
    }, 1600);
  };

  const handleClose = () => {
    if (isElection && !finalWon) {
      onClose();
      setTimeout(() => setGameOver('Вы проиграли выборы и покидаете президентский пост.'), 300);
    } else {
      onClose();
    }
  };

  return (
    <Modal onClose={finished ? handleClose : undefined} width={500}>
      <ModalHeader title="🗳️ Предвыборные дебаты" onClose={finished ? handleClose : undefined} />
      <div className="debate-body">
        <div className="debate-rules">
          🧠 Логика &gt; ⚔️ Агрессия &gt; 🗣️ Популизм &gt; 🧠 Логика
        </div>

        {!finished ? (
          <>
            <div className="debate-score-row">
              <div className="debate-score-side">
                <span className="debate-score-label">Вы</span>
                <span className="debate-score-num">{playerScore}</span>
              </div>
              <div className="debate-round-info">Раунд {round} / {MAX_ROUNDS}</div>
              <div className="debate-score-side right">
                <span className="debate-score-num">{oppScore}</span>
                <span className="debate-score-label">Оппонент</span>
              </div>
            </div>

            {roundResult ? (
              <div className="debate-round-result">
                <div className="debate-choices">
                  <span>{roundResult.playerTactic.icon} {roundResult.playerTactic.id}</span>
                  <span className="vs">vs</span>
                  <span>{roundResult.oppTactic.icon} {roundResult.oppTactic.id}</span>
                </div>
                <div className={`debate-verdict ${roundResult.winner}`}>
                  {roundResult.winner === 'player' ? '✅ Вы выиграли раунд!' :
                   roundResult.winner === 'opponent' ? '❌ Оппонент выиграл раунд' :
                   '🤝 Ничья'}
                </div>
              </div>
            ) : (
              <div className="debate-prompt">Выберите тактику:</div>
            )}

            <div className="debate-tactics">
              {TACTICS.map(t => (
                <button
                  key={t.id}
                  className="tactic-btn"
                  disabled={disabled}
                  onClick={() => playRound(t.id)}
                >
                  <span className="tactic-icon">{t.icon}</span>
                  <span className="tactic-name">{t.id}</span>
                  <span className="tactic-hint">бьёт {t.beats}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="debate-final">
            <div className={`debate-final-result ${finalWon ? 'win' : 'lose'}`}>
              {finalWon
                ? `🎉 Победа! (${playerScore}:${oppScore}) — Вы переизбраны!`
                : `😞 Поражение (${playerScore}:${oppScore}) — Вы не переизбраны.`}
            </div>
            <button className="btn btn-primary" onClick={handleClose}>
              {isElection && !finalWon ? '💀 Конец игры' : 'Продолжить'}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
