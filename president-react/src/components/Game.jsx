import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { useAccountStore } from '../store/useAccountStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { Header } from './Header';
import { MainTab } from './tabs/MainTab';
import { LawsTab } from './tabs/LawsTab';
import { EnterprisesTab } from './tabs/EnterprisesTab';
import { MinistersTab } from './tabs/MinistersTab';
import { SettingsTab } from './tabs/SettingsTab';
import { OnlineTab } from './tabs/OnlineTab';
import { DonateTab } from './tabs/DonateTab';
import { DebateModal } from './modals/DebateModal';
import { CrisisModal } from './modals/CrisisModal';
import { AiAdvisorModal } from './modals/AiAdvisorModal';
import { EventToast } from './EventToast';
import { LogDrawer } from './widgets/LogDrawer';

const TABS = [
  { id: 'main',        label: '🏠 Главная' },
  { id: 'laws',        label: '📜 Законы' },
  { id: 'enterprises', label: '🏭 Предприятия' },
  { id: 'ministers',   label: '👥 Министры' },
  { id: 'online',      label: '🌐 Онлайн' },
  { id: 'settings',    label: '⚙️ Настройки' },
  { id: 'donate',      label: '💎 Донат' },
];

const MONTH_DURATION = 90;

export function Game() {
  const { activeTab, setTab, nextMonth, isElectionMonth, setGameOver, gameState } = useGameStore();
  const { updateStats } = useAccountStore();
  const { init: initTheme } = useSettingsStore();
  const [timeLeft, setTimeLeft] = useState(MONTH_DURATION);
  const [paused, setPaused] = useState(false);
  const [showElectionDebate, setShowElectionDebate] = useState(false);
  const [showAi, setShowAi] = useState(false);
  const timerRef = useRef(null);
  const pausedRef = useRef(false);

  useEffect(() => { initTheme(); }, []);

  pausedRef.current = paused;

  const doNextMonth = () => {
    const go = nextMonth();
    setTimeLeft(MONTH_DURATION);
    if (go.over) {
      if (gameState) updateStats(gameState);
      setGameOver(go.reason);
      return;
    }
    if (isElectionMonth()) {
      setPaused(true);
      setShowElectionDebate(true);
    }
  };

  useEffect(() => {
    timerRef.current = setInterval(() => {
      if (pausedRef.current) return;
      setTimeLeft(t => {
        if (t <= 1) { doNextMonth(); return MONTH_DURATION; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const handleDebateClose = () => { setShowElectionDebate(false); setPaused(false); };

  const hasCrisis = !!gameState?.activeCrisis;

  return (
    <div className="game-layout">
      <Header timeLeft={timeLeft} timerUrgent={timeLeft <= 15} />

      <nav className="tabs-nav">
        {TABS.map(t => (
          <button key={t.id} className={`tab-btn ${activeTab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
            {t.id === 'main' && hasCrisis && <span className="tab-crisis-badge">!</span>}
          </button>
        ))}
        <div className="tabs-nav-spacer" />
        <button className="ai-nav-btn" onClick={() => setShowAi(true)} title="AI Советник">🤖</button>
        <LogDrawer />
      </nav>

      <main className="game-content">
        {activeTab === 'main'        && <MainTab onNextMonth={doNextMonth} />}
        {activeTab === 'laws'        && <LawsTab />}
        {activeTab === 'enterprises' && <EnterprisesTab />}
        {activeTab === 'ministers'   && <MinistersTab />}
        {activeTab === 'online'      && <OnlineTab />}
        {activeTab === 'settings'    && <SettingsTab />}
        {activeTab === 'donate'      && <DonateTab />}
      </main>

      <EventToast />

      {hasCrisis && <CrisisModal />}
      {showElectionDebate && <DebateModal isElection onClose={handleDebateClose} />}
      {showAi && <AiAdvisorModal onClose={() => setShowAi(false)} />}
    </div>
  );
}
