import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { SlotsModal } from '../modals/SlotsModal';
import { DebateModal } from '../modals/DebateModal';
import { SaveModal } from '../modals/SaveModal';
import { PulseWidget } from '../widgets/PulseWidget';
import { LastEventWidget } from '../widgets/LastEventWidget';
import { MinistersAlertWidget } from '../widgets/MinistersAlertWidget';
import { TreasuryWidget } from '../widgets/TreasuryWidget';
import { AchievementsWidget } from '../widgets/AchievementsWidget';

export function MainTab({ onNextMonth }) {
  const { consultMinisters } = useGameStore();
  const [showSlots, setShowSlots] = useState(false);
  const [showDebate, setShowDebate] = useState(false);
  const [showSave, setShowSave] = useState(false);

  return (
    <div className="main-tab">

      {/* Колонка действий */}
      <div className="main-col-actions">
        <div className="card actions-card">
          <h3 className="card-title">⚡ Действия</h3>
          <div className="actions-grid">
            <button className="action-btn primary" onClick={onNextMonth}>
              <span className="action-btn-icon">⏩</span>
              <span className="action-btn-label">Следующий месяц</span>
            </button>
            <button className="action-btn" onClick={consultMinisters}>
              <span className="action-btn-icon">💬</span>
              <span className="action-btn-label">Совет министров</span>
            </button>
            <button className="action-btn accent" onClick={() => setShowSlots(true)}>
              <span className="action-btn-icon">🎰</span>
              <span className="action-btn-label">Слот-машина</span>
            </button>
            <button className="action-btn" onClick={() => setShowDebate(true)}>
              <span className="action-btn-icon">🗳️</span>
              <span className="action-btn-label">Дебаты (тест)</span>
            </button>
            <button className="action-btn" onClick={() => setShowSave(true)}>
              <span className="action-btn-icon">💾</span>
              <span className="action-btn-label">Сохранить</span>
            </button>
          </div>
        </div>
      </div>

      {/* Центральная колонка — живые виджеты */}
      <div className="main-col-center">
        <LastEventWidget />
        <PulseWidget />
      </div>

      {/* Правая колонка */}
      <div className="main-col-right">
        <TreasuryWidget />
        <MinistersAlertWidget />
        <AchievementsWidget />
      </div>

      {showSlots  && <SlotsModal  onClose={() => setShowSlots(false)} />}
      {showDebate && <DebateModal onClose={() => setShowDebate(false)} />}
      {showSave   && <SaveModal   onClose={() => setShowSave(false)} />}
    </div>
  );
}
