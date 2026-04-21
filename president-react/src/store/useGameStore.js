import { create } from 'zustand';
import { LAWS } from '../data/laws';
import { ENTERPRISES } from '../data/enterprises';
import { RANDOM_EVENTS } from '../data/events';
import { CRISES } from '../data/crises';
import { ACHIEVEMENTS } from '../data/achievements';
import { createMinister, MINISTER_POSTS, ministerAdvice } from '../data/ministers';

const clamp = (v, min = 0, max = 100) => Math.max(min, Math.min(max, v));

const SAVE_KEY = 'president_save_v2';

// Модификаторы сложности
const DIFFICULTY = {
  easy:   { startTreasury: 2000, eventChance: 0.3, crisisChance: 0.05, label: 'Лёгкая' },
  normal: { startTreasury: 1000, eventChance: 0.45, crisisChance: 0.1,  label: 'Нормальная' },
  hard:   { startTreasury: 500,  eventChance: 0.6,  crisisChance: 0.18, label: 'Сложная' },
};

function initialState(difficulty = 'normal') {
  const diff = DIFFICULTY[difficulty] || DIFFICULTY.normal;
  return {
    month: 1,
    treasury: diff.startTreasury,
    economy: 50,
    approval: 50,
    opposition: 30,
    adoptedLaws: [],
    builtEnterprises: [],
    ministers: Array.from({ length: 5 }, (_, i) => createMinister(i)),
    log: [],
    lastEvent: null,
    trends: [],
    achievements: [],       // id[] разблокированных достижений
    activeCrisis: null,     // текущий кризис { ...crisis, resolvedAt }
    crisesWeathered: 0,
    slotJackpot: false,
    difficulty,
    score: 0,               // очки за игру
  };
}

export const useGameStore = create((set, get) => ({
  // ── Состояние ──────────────────────────────────────────────
  screen: 'splash',
  gameState: null,
  activeTab: 'main',
  selectedMinisterId: null,
  selectedLawId: null,
  tutorialStep: 0,
  saves: loadAllSaves(),

  // ── Навигация ──────────────────────────────────────────────
  setScreen: screen => set({ screen }),
  setTab: tab => set({ activeTab: tab }),
  selectMinister: id => set({ selectedMinisterId: id }),
  selectLaw: id => set({ selectedLawId: id }),

  // ── Новая игра ─────────────────────────────────────────────
  newGame: (difficulty = 'normal') => {
    const gs = initialState(difficulty);
    set({
      gameState: gs,
      screen: 'game',
      activeTab: 'main',
      selectedMinisterId: null,
      selectedLawId: null,
    });
    get().addLog('🏛️ Добро пожаловать в президентское кресло!', 'good');
  },

  // ── Обучение ───────────────────────────────────────────────
  startTutorial: () => set({ screen: 'tutorial', tutorialStep: 0 }),
  nextTutorialStep: () => {
    const { tutorialStep } = get();
    const maxStep = 5;
    if (tutorialStep >= maxStep) {
      get().newGame();
    } else {
      set({ tutorialStep: tutorialStep + 1 });
    }
  },
  skipTutorial: () => get().newGame(),

  // ── Лог ────────────────────────────────────────────────────
  addLog: (text, type = 'neutral') => set(s => ({
    gameState: {
      ...s.gameState,
      log: [{ id: Date.now() + Math.random(), text, type, month: s.gameState?.month ?? 1 }, ...s.gameState.log].slice(0, 60),
    },
  })),

  // ── Следующий месяц ────────────────────────────────────────
  nextMonth: () => {
    const gs = { ...get().gameState };
    const ministers = gs.ministers.map(m => ({ ...m }));

    // Случайное событие (45%)
    let lastEvent = null;
    if (Math.random() < 0.45) {
      const ev = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
      const sCopy = { ...gs };
      ev.apply(sCopy, ministers);
      Object.assign(gs, sCopy);
      lastEvent = { name: ev.name, desc: ev.desc, type: ev.type };
      get().addLog(`🌍 ${ev.name}: ${ev.desc}`, ev.type === 'good' ? 'good' : ev.type === 'bad' ? 'bad' : 'neutral');
    }

    // Экономика
    let ecoΔ = Math.floor(Math.random() * 7) - 3;
    gs.adoptedLaws.forEach(id => {
      const law = LAWS.find(l => l.id === id);
      if (law) ecoΔ += law.eco;
    });
    gs.economy = clamp(gs.economy + ecoΔ);

    // Рейтинг
    let appΔ = Math.floor((gs.economy - 50) / 2) + Math.floor(Math.random() * 11) - 5;
    gs.adoptedLaws.forEach(id => {
      const law = LAWS.find(l => l.id === id);
      if (law) appΔ += law.app;
    });
    gs.approval = clamp(gs.approval + appΔ);

    // Расходы на законы
    gs.treasury -= 20 + gs.adoptedLaws.length * 5;

    // Предприятия
    const avgComp = ministers.length
      ? ministers.reduce((a, m) => a + m.competence, 0) / ministers.length
      : 50;
    const bonus = 1 + (avgComp - 50) / 100;
    gs.builtEnterprises.forEach(id => {
      const ent = ENTERPRISES.find(e => e.id === id);
      if (!ent) return;
      gs.treasury += Math.floor(ent.income * bonus);
      gs.treasury -= ent.upkeep;
    });

    // Нелояльные министры воруют
    ministers.forEach(m => {
      if (m.loyalty < 30 && Math.random() < 0.2) {
        const loss = 50 + Math.floor(Math.random() * 150);
        gs.treasury -= loss;
        get().addLog(`💸 ${m.postTitle} ${m.name} растратил казённые деньги!`, 'bad');
      }
    });

    if (gs.treasury < 0) {
      gs.treasury = 0;
      gs.economy = clamp(gs.economy - 10);
    }

    // Протесты
    if (gs.opposition > 70 && Math.random() < 0.3) {
      gs.approval = clamp(gs.approval - 10);
      gs.treasury = Math.max(0, gs.treasury - 50);
      gs.opposition = clamp(gs.opposition - 20);
      get().addLog('🚨 Масштабные протесты! Рейтинг и казна падают.', 'bad');
    } else if (gs.opposition > 50 && Math.random() < 0.15) {
      gs.approval = clamp(gs.approval - 3);
      get().addLog('📢 Митинги оппозиции. Рейтинг немного снизился.', 'bad');
    }

    // Лояльность министров медленно падает
    ministers.forEach(m => {
      if (Math.random() < 0.1) m.loyalty = clamp(m.loyalty - 2);
    });

    gs.ministers = ministers;
    gs.month += 1;

    // Тренды
    const trendPoint = { month: gs.month - 1, economy: gs.economy, approval: gs.approval, treasury: gs.treasury, opposition: gs.opposition };
    gs.trends = [...(gs.trends || []), trendPoint].slice(-8);
    gs.lastEvent = lastEvent;

    // Очки
    gs.score = (gs.score || 0) + Math.max(0, gs.approval) + Math.max(0, gs.economy / 2);

    // Кризис (случайный, если нет активного)
    const diff = DIFFICULTY[gs.difficulty] || DIFFICULTY.normal;
    if (!gs.activeCrisis && Math.random() < diff.crisisChance) {
      const crisis = CRISES[Math.floor(Math.random() * CRISES.length)];
      gs.activeCrisis = { ...crisis };
      get().addLog(`🚨 КРИЗИС: ${crisis.title}`, 'bad');
    }

    get().addLog(
      `📅 Месяц ${gs.month - 1} завершён. Экономика: ${ecoΔ >= 0 ? '+' : ''}${ecoΔ}, Рейтинг: ${appΔ >= 0 ? '+' : ''}${appΔ}`,
      'neutral'
    );

    set({ gameState: gs });

    // Проверка достижений
    get()._checkAchievements();

    // Проверка конца игры
    return get().checkGameOver();
  },

  // ── Разрешить кризис ───────────────────────────────────────
  resolveCrisis: (optionIdx) => {
    const gs = { ...get().gameState };
    if (!gs.activeCrisis) return;
    const option = gs.activeCrisis.options[optionIdx];
    if (!option) return;
    if (gs.treasury < option.cost) {
      get().addLog(`❌ Недостаточно средств для этого решения (нужно ${option.cost}$)`, 'bad');
      return;
    }
    gs.treasury -= option.cost;
    gs.economy   = clamp(gs.economy   + option.eco);
    gs.approval  = clamp(gs.approval  + option.app);
    gs.opposition= clamp(gs.opposition+ option.opp);
    gs.crisesWeathered = (gs.crisesWeathered || 0) + 1;
    get().addLog(`✅ Кризис разрешён: ${option.label}`, 'good');
    gs.activeCrisis = null;
    set({ gameState: gs });
    get()._checkAchievements();
  },

  // ── Проверка достижений ────────────────────────────────────
  _checkAchievements: () => {
    const gs = get().gameState;
    if (!gs) return;
    const newUnlocked = [];
    ACHIEVEMENTS.forEach(ach => {
      if (!gs.achievements.includes(ach.id) && ach.check(gs)) {
        newUnlocked.push(ach.id);
        get().addLog(`🏆 Достижение разблокировано: ${ach.icon} ${ach.name}!`, 'good');
      }
    });
    if (newUnlocked.length) {
      set({ gameState: { ...gs, achievements: [...gs.achievements, ...newUnlocked] } });
    }
  },

  // ── Принять закон ──────────────────────────────────────────
  adoptLaw: (lawId) => {
    const gs = get().gameState;
    const law = LAWS.find(l => l.id === lawId);
    if (!law) return { ok: false, msg: 'Закон не найден' };
    if (gs.adoptedLaws.includes(lawId)) return { ok: false, msg: 'Закон уже принят' };
    if (gs.treasury < law.cost) return { ok: false, msg: `Нужно ${law.cost}$, в казне только ${gs.treasury}$` };

    const newGs = {
      ...gs,
      treasury: gs.treasury - law.cost,
      adoptedLaws: [...gs.adoptedLaws, lawId],
      economy: clamp(gs.economy + Math.floor(law.eco / 2)),
      approval: clamp(gs.approval + Math.floor(law.app / 2)),
      opposition: clamp(gs.opposition + (law.app < 0 ? 5 : -2)),
    };
    set({ gameState: newGs });
    get().addLog(`✅ Принят закон: ${law.icon} ${law.name}`, 'good');
    return { ok: true };
  },

  // ── Построить предприятие ──────────────────────────────────
  buildEnterprise: (entId) => {
    const gs = get().gameState;
    const ent = ENTERPRISES.find(e => e.id === entId);
    if (!ent) return { ok: false, msg: 'Предприятие не найдено' };
    if (gs.treasury < ent.cost) return { ok: false, msg: `Нужно ${ent.cost}$, в казне только ${gs.treasury}$` };

    set({ gameState: { ...gs, treasury: gs.treasury - ent.cost, builtEnterprises: [...gs.builtEnterprises, entId] } });
    get().addLog(`🏗️ Построено: ${ent.icon} ${ent.name}`, 'good');
    return { ok: true };
  },

  // ── Уволить министра ───────────────────────────────────────
  fireMinister: (ministerId) => {
    const gs = get().gameState;
    if (gs.treasury < 100) return { ok: false, msg: 'Нужно 100$ для увольнения' };
    const minister = gs.ministers.find(m => m.id === ministerId);
    if (!minister) return { ok: false, msg: 'Министр не найден' };

    const newMinisters = gs.ministers
      .filter(m => m.id !== ministerId)
      .map(m => ({ ...m, loyalty: clamp(m.loyalty - 10) }));

    set({ gameState: { ...gs, treasury: gs.treasury - 100, ministers: newMinisters }, selectedMinisterId: null });
    get().addLog(`❌ ${minister.postTitle} ${minister.name} уволен.`, 'neutral');
    return { ok: true };
  },

  // ── Нанять министра ────────────────────────────────────────
  hireMinister: () => {
    const gs = get().gameState;
    if (gs.treasury < 200) return { ok: false, msg: 'Нужно 200$ для найма' };
    const usedPostIds = gs.ministers.map(m => m.postId);
    const freeIdx = MINISTER_POSTS.findIndex(p => !usedPostIds.includes(p.id));
    const newM = createMinister(freeIdx >= 0 ? freeIdx : Math.floor(Math.random() * 8));
    set({ gameState: { ...gs, treasury: gs.treasury - 200, ministers: [...gs.ministers, newM] } });
    get().addLog(`✅ Нанят: ${newM.postTitle} ${newM.name}`, 'good');
    return { ok: true };
  },

  // ── Совет министров ────────────────────────────────────────
  consultMinisters: () => {
    const situations = ['кризис', 'стабильность', 'рост', 'угроза', 'неопределённость'];
    const situation = situations[Math.floor(Math.random() * situations.length)];
    const gs = get().gameState;
    get().addLog('💬 Совет министров:', 'neutral');
    gs.ministers.forEach(m => {
      get().addLog(`  ${m.postIcon} ${m.name}: ${ministerAdvice(m, situation)}`, 'neutral');
    });
  },

  // ── Слот-машина ────────────────────────────────────────────
  spinSlots: (bet) => {
    const gs = get().gameState;
    if (bet > gs.treasury) return { ok: false, msg: 'Недостаточно средств в казне' };
    const symbols = ['🍒','🍋','🍊','⭐','💎','🔔'];
    const values  = { '🍒': 2, '🍋': 3, '🍊': 4, '⭐': 10, '💎': 20, '🔔': 5 };
    const result = [0,1,2].map(() => symbols[Math.floor(Math.random() * symbols.length)]);
    let win = 0;
    if (result[0] === result[1] && result[1] === result[2]) win = bet * values[result[0]];
    else if (result[0] === result[1] || result[1] === result[2] || result[0] === result[2]) win = bet * 2;
    const newTreasury = gs.treasury - bet + win;
    const slotJackpot = gs.slotJackpot || (win >= bet * 10);
    set({ gameState: { ...gs, treasury: newTreasury, slotJackpot } });
    if (win > 0) get().addLog(`🎰 Слоты: выигрыш +${win}$!`, 'good');
    else get().addLog(`🎰 Слоты: проигрыш -${bet}$`, 'bad');
    return { ok: true, result, win, bet };
  },

  // ── Дебаты ─────────────────────────────────────────────────
  applyDebateResult: (won) => {
    const gs = get().gameState;
    if (won) {
      set({ gameState: { ...gs, approval: clamp(gs.approval + 5) } });
      get().addLog('🗳️ Победа в дебатах! Переизбраны на новый срок.', 'good');
    } else {
      get().addLog('❌ Поражение в дебатах. Вы покидаете пост.', 'bad');
    }
  },

  // ── Проверка конца игры ────────────────────────────────────
  checkGameOver: () => {
    const gs = get().gameState;
    if (gs.approval <= 5) return { over: true, reason: 'Ваш рейтинг упал до нуля. Народ требует отставки!' };
    if (gs.treasury <= 0 && gs.economy <= 10) return { over: true, reason: 'Страна обанкротилась. Экономический коллапс!' };
    return { over: false };
  },

  isElectionMonth: () => {
    const gs = get().gameState;
    return gs && gs.month > 1 && (gs.month - 1) % 12 === 0;
  },

  setGameOver: (reason) => set({ screen: 'gameover', gameOverReason: reason }),
  gameOverReason: '',

  // ── Загрузить состояние игры напрямую ─────────────────────
  loadGameState: (gameState) => {
    set({ gameState, screen: 'game', activeTab: 'main' });
    useGameStore.getState().addLog('📂 Сохранение загружено.', 'good');
  },
}));

function _noop() {}
