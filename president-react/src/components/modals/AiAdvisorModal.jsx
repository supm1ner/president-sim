import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { askAiAdvisor } from '../../services/aiAdvisor';
import { Modal, ModalHeader } from '../Modal';

const QUICK_QUESTIONS = [
  'Что мне сделать прямо сейчас для роста рейтинга?',
  'Как улучшить экономику страны?',
  'Какой закон принять в первую очередь?',
  'Как снизить оппозицию?',
  'Стоит ли строить предприятия сейчас?',
];

export function AiAdvisorModal({ onClose }) {
  const { gameState } = useGameStore();
  const { aiKey, aiModel } = useSettingsStore();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  const ask = async (q) => {
    const text = q || question;
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    setAnswer('');
    try {
      const resp = await askAiAdvisor({ apiKey: aiKey, model: aiModel, gameState, question: text });
      setAnswer(resp);
      setHistory(h => [{ q: text, a: resp }, ...h].slice(0, 5));
      setQuestion('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal onClose={onClose} width={540}>
      <ModalHeader title="🤖 AI Советник" onClose={onClose} />
      <div className="ai-modal-body">
        {!aiKey && (
          <div className="ai-no-key">
            ⚠️ API ключ не настроен. Добавьте его во вкладке <strong>Настройки → AI Советник</strong>.
          </div>
        )}

        <div className="ai-quick-btns">
          {QUICK_QUESTIONS.map((q, i) => (
            <button key={i} className="ai-quick-btn" onClick={() => ask(q)} disabled={loading || !aiKey}>
              {q}
            </button>
          ))}
        </div>

        <div className="ai-input-row">
          <input
            className="ai-input"
            placeholder="Задайте свой вопрос советнику..."
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && ask()}
            disabled={loading || !aiKey}
          />
          <button className="btn btn-primary" onClick={() => ask()} disabled={loading || !aiKey || !question.trim()}>
            {loading ? '⏳' : '→'}
          </button>
        </div>

        {loading && <div className="ai-loading">🤔 Советник думает...</div>}
        {error   && <div className="ai-error">❌ {error}</div>}
        {answer  && (
          <div className="ai-answer">
            <div className="ai-answer-label">💡 Совет:</div>
            <div className="ai-answer-text">{answer}</div>
          </div>
        )}

        {history.length > 0 && (
          <div className="ai-history">
            <div className="ai-history-label">История</div>
            {history.map((h, i) => (
              <div key={i} className="ai-history-item">
                <div className="ai-h-q">❓ {h.q}</div>
                <div className="ai-h-a">💡 {h.a}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
