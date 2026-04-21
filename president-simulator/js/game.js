// ============================================================
// GAME — вся игровая логика
// ============================================================

class Game {
  constructor() {
    this.state = null;
    this.timerInterval = null;
    this.timeLeft = 90;
    this.timerPaused = false;
    this.selectedMinisterIdx = -1;
    this.selectedLawId = null;
    this.selectedEnterpriseId = null;
  }

  // ---------- ИНИЦИАЛИЗАЦИЯ ----------

  newGame() {
    this.state = {
      month: 1,
      treasury: 1000,
      economy: 50,
      approval: 50,
      opposition: 30,
      laws: [],          // массив id принятых законов
      enterprises: [],   // массив id построенных предприятий (могут повторяться)
      ministers: this._generateMinisters(5),
    };
    this.timeLeft = 90;
    this.timerPaused = false;
  }

  _generateMinisters(count) {
    const posts = [...MINISTER_POSTS];
    const ministers = [];
    for (let i = 0; i < count; i++) {
      ministers.push({
        name: MINISTER_NAMES[Math.floor(Math.random() * MINISTER_NAMES.length)],
        post: posts[i] || 'Советник',
        loyalty: 30 + Math.floor(Math.random() * 60),
        competence: 30 + Math.floor(Math.random() * 60),
        avatar: MINISTER_AVATARS[Math.floor(Math.random() * MINISTER_AVATARS.length)],
      });
    }
    return ministers;
  }

  // ---------- ЕЖЕМЕСЯЧНОЕ ОБНОВЛЕНИЕ ----------

  nextMonth() {
    const s = this.state;

    // Случайное событие (40% шанс)
    let eventResult = null;
    if (Math.random() < 0.4) {
      const ev = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
      ev.apply(s, s.ministers);
      eventResult = ev;
    }

    // Экономика
    let ecoChange = Math.floor(Math.random() * 7) - 3;
    s.laws.forEach(id => {
      const law = LAWS.find(l => l.id === id);
      if (law) ecoChange += law.eco;
    });
    s.economy = clamp(s.economy + ecoChange);

    // Рейтинг
    let appChange = Math.floor((s.economy - 50) / 2) + Math.floor(Math.random() * 11) - 5;
    s.laws.forEach(id => {
      const law = LAWS.find(l => l.id === id);
      if (law) appChange += law.app;
    });
    s.approval = clamp(s.approval + appChange);

    // Расходы на законы
    s.treasury -= 20 + s.laws.length * 5;

    // Доходы/расходы предприятий
    const avgComp = s.ministers.length
      ? s.ministers.reduce((a, m) => a + m.competence, 0) / s.ministers.length
      : 50;
    const bonus = 1 + (avgComp - 50) / 100;

    s.enterprises.forEach(id => {
      const ent = ENTERPRISES.find(e => e.id === id);
      if (!ent) return;
      s.treasury += Math.floor(ent.income * bonus);
      s.treasury -= ent.upkeep;
    });

    // Нелояльные министры воруют
    s.ministers.forEach(m => {
      if (m.loyalty < 30 && Math.random() < 0.2) {
        const loss = 50 + Math.floor(Math.random() * 150);
        s.treasury -= loss;
      }
    });

    if (s.treasury < 0) {
      s.treasury = 0;
      s.economy = clamp(s.economy - 10);
    }

    // Протесты
    let protestMsg = null;
    if (s.opposition > 70 && Math.random() < 0.3) {
      s.approval = clamp(s.approval - 10);
      s.treasury = Math.max(0, s.treasury - 50);
      s.opposition = clamp(s.opposition - 20);
      protestMsg = { text: 'МАСШТАБНЫЕ ПРОТЕСТЫ! Рейтинг и казна падают.', type: 'danger' };
    } else if (s.opposition > 50 && Math.random() < 0.1) {
      s.approval = clamp(s.approval - 2);
      protestMsg = { text: 'Небольшие митинги оппозиции. Рейтинг немного снижен.', type: 'warning' };
    }

    // Лояльность министров медленно падает
    s.ministers.forEach(m => {
      if (Math.random() < 0.1) m.loyalty = clamp(m.loyalty - 2);
    });

    // Случайная отставка министра (5% шанс)
    let resignedMinister = null;
    if (s.ministers.length > 1 && Math.random() < 0.05) {
      const idx = Math.floor(Math.random() * s.ministers.length);
      resignedMinister = s.ministers.splice(idx, 1)[0];
    }

    s.month++;

    return { eventResult, protestMsg, resignedMinister, ecoChange, appChange };
  }

  // ---------- ДЕЙСТВИЯ ИГРОКА ----------

  adoptLaw(lawId) {
    const law = LAWS.find(l => l.id === lawId);
    if (!law) return { ok: false, msg: 'Закон не найден' };
    if (this.state.laws.includes(lawId)) return { ok: false, msg: 'Закон уже принят' };
    if (this.state.treasury < law.cost) return { ok: false, msg: 'Недостаточно средств в казне' };

    this.state.treasury -= law.cost;
    this.state.laws.push(lawId);

    // Немедленный эффект (половина)
    this.state.economy = clamp(this.state.economy + Math.floor(law.eco / 2));
    this.state.approval = clamp(this.state.approval + Math.floor(law.app / 2));

    // Реакция оппозиции
    if (law.app < 0) {
      this.state.opposition = clamp(this.state.opposition + 5);
    } else {
      this.state.opposition = clamp(this.state.opposition - 2);
    }

    return { ok: true };
  }

  buildEnterprise(entId) {
    const ent = ENTERPRISES.find(e => e.id === entId);
    if (!ent) return { ok: false, msg: 'Предприятие не найдено' };
    if (this.state.treasury < ent.cost) return { ok: false, msg: 'Недостаточно средств в казне' };

    this.state.treasury -= ent.cost;
    this.state.enterprises.push(entId);
    return { ok: true };
  }

  fireMinister(idx) {
    if (idx < 0 || idx >= this.state.ministers.length) return { ok: false, msg: 'Министр не найден' };
    if (this.state.treasury < 100) return { ok: false, msg: 'Нужно 100$ для увольнения' };

    const fired = this.state.ministers.splice(idx, 1)[0];
    this.state.treasury -= 100;
    this.state.ministers.forEach(m => m.loyalty = clamp(m.loyalty - 10));
    return { ok: true, fired };
  }

  hireMinister() {
    if (this.state.treasury < 200) return { ok: false, msg: 'Нужно 200$ для найма' };

    const posts = MINISTER_POSTS.filter(p => !this.state.ministers.find(m => m.post === p));
    const post = posts.length ? posts[0] : 'Советник';
    const minister = {
      name: MINISTER_NAMES[Math.floor(Math.random() * MINISTER_NAMES.length)],
      post,
      loyalty: 30 + Math.floor(Math.random() * 50),
      competence: 40 + Math.floor(Math.random() * 50),
      avatar: MINISTER_AVATARS[Math.floor(Math.random() * MINISTER_AVATARS.length)],
    };
    this.state.ministers.push(minister);
    this.state.treasury -= 200;
    return { ok: true, minister };
  }

  consultMinisters() {
    const situations = ['кризис', 'стабильность', 'рост', 'неопределённость', 'угроза'];
    const situation = situations[Math.floor(Math.random() * situations.length)];
    return this.state.ministers.map(m => {
      let advice;
      if (m.competence > 70) advice = `Действуйте уверенно — ситуация "${situation}" под контролем.`;
      else if (m.competence > 40) advice = `Ситуация "${situation}" требует обдумывания.`;
      else advice = `Я не знаю, как реагировать на "${situation}". Решайте сами.`;
      return { minister: m, advice };
    });
  }

  // ---------- СЛОТ-МАШИНА ----------

  spinSlots(bet) {
    const symbols = ['🍒','🍋','🍊','⭐','💎','🔔'];
    const values  = { '🍒': 2, '🍋': 3, '🍊': 4, '⭐': 10, '💎': 20, '🔔': 5 };

    if (bet > this.state.treasury) return { ok: false, msg: 'Недостаточно средств в казне' };

    this.state.treasury -= bet;
    const result = [0,1,2].map(() => symbols[Math.floor(Math.random() * symbols.length)]);

    let win = 0;
    if (result[0] === result[1] && result[1] === result[2]) {
      win = bet * values[result[0]];
    } else if (result[0] === result[1] || result[1] === result[2] || result[0] === result[2]) {
      win = bet * 2;
    }

    this.state.treasury += win;
    return { ok: true, result, win, bet };
  }

  // ---------- ДЕБАТЫ ----------

  playDebateRound(playerTactic, round) {
    const tactics = ['Логика', 'Агрессия', 'Популизм'];
    const rules = {
      'Логика-Агрессия': 'player',
      'Агрессия-Популизм': 'player',
      'Популизм-Логика': 'player',
    };
    const oppTactic = tactics[Math.floor(Math.random() * tactics.length)];
    const key = `${playerTactic}-${oppTactic}`;
    const revKey = `${oppTactic}-${playerTactic}`;

    let winner = 'draw';
    if (rules[key]) winner = 'player';
    else if (rules[revKey]) winner = 'opponent';

    return { playerTactic, oppTactic, winner };
  }

  applyDebateResult(playerWon) {
    if (playerWon) {
      this.state.approval = clamp(this.state.approval + 5);
    }
  }

  // ---------- ПРОВЕРКА КОНЦА ИГРЫ ----------

  checkGameOver() {
    const s = this.state;
    if (s.approval <= 5) return { over: true, reason: 'Ваш рейтинг упал до нуля. Народ требует отставки!' };
    if (s.treasury <= 0 && s.economy <= 10) return { over: true, reason: 'Страна обанкротилась. Экономический коллапс!' };
    return { over: false };
  }

  isElectionMonth() {
    return this.state.month > 1 && (this.state.month - 1) % 12 === 0;
  }

  // ---------- СОХРАНЕНИЕ / ЗАГРУЗКА ----------

  save() {
    try {
      localStorage.setItem('president_save', JSON.stringify(this.state));
      return true;
    } catch { return false; }
  }

  load() {
    try {
      const raw = localStorage.getItem('president_save');
      if (!raw) return false;
      this.state = JSON.parse(raw);
      return true;
    } catch { return false; }
  }
}

const game = new Game();
