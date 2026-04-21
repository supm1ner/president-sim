// ============================================================
// UI — весь интерфейс, события, таймер
// ============================================================

const UI = {
  // ---------- ИНИЦИАЛИЗАЦИЯ ----------

  init() {
    this._bindTabs();
    this._bindSplash();
    this._bindMainActions();
    this._bindLaws();
    this._bindEnterprises();
    this._bindMinisters();
    this._bindSlots();
    this._bindDebate();
    this._bindModals();
  },

  // ---------- СПЛЭШ ----------

  _bindSplash() {
    document.getElementById('btn-new-game').addEventListener('click', () => {
      game.newGame();
      this._startGame();
    });

    document.getElementById('btn-load-game').addEventListener('click', () => {
      if (game.load()) {
        this._startGame();
        this.log('📂 Игра загружена.', 'success');
      } else {
        this.notify('Сохранение не найдено.');
      }
    });
  },

  _startGame() {
    document.getElementById('splash-screen').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    this.updateStats();
    this.renderLaws();
    this.renderEnterprises();
    this.renderMinisters();
    this.renderActiveEnterprises();
    this.renderActiveLaws();
    this.log('🏛️ Добро пожаловать в президентское кресло!', 'success');
    this._startTimer();
  },

  // ---------- ВКЛАДКИ ----------

  _bindTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
      });
    });
  },

  // ---------- ГЛАВНАЯ ----------

  _bindMainActions() {
    document.getElementById('btn-next-month').addEventListener('click', () => this._doNextMonth());
    document.getElementById('btn-consult').addEventListener('click', () => this._doConsult());
    document.getElementById('btn-slots').addEventListener('click', () => Slots.open());
    document.getElementById('btn-debate-test').addEventListener('click', () => {
      game.timerPaused = true;
      Debate.open(won => {});
    });
    document.getElementById('btn-save').addEventListener('click', () => {
      game.save() ? this.log('💾 Игра сохранена.', 'success') : this.notify('Не удалось сохранить.');
    });
    document.getElementById('btn-load').addEventListener('click', () => {
      if (game.load()) {
        this.updateStats();
        this.renderLaws();
        this.renderEnterprises();
        this.renderMinisters();
        this.renderActiveEnterprises();
        this.renderActiveLaws();
        this.log('📂 Игра загружена.', 'success');
      } else {
        this.notify('Сохранение не найдено.');
      }
    });
    document.getElementById('btn-quit').addEventListener('click', () => {
      document.getElementById('app').classList.add('hidden');
      document.getElementById('splash-screen').classList.remove('hidden');
      this._stopTimer();
    });
  },

  _doNextMonth() {
    const result = game.nextMonth();
    this._resetTimer();

    if (result.eventResult) {
      this.log(`🌍 ${result.eventResult.name}: ${result.eventResult.desc}`, result.eventResult.type);
    }
    if (result.protestMsg) {
      this.log(`🚨 ${result.protestMsg.text}`, result.protestMsg.type);
    }
    if (result.resignedMinister) {
      this.log(`💼 Министр ${result.resignedMinister.name} ушёл в отставку.`, 'warning');
    }

    this.log(`📅 Месяц ${game.state.month - 1} завершён. Экономика: ${result.ecoChange >= 0 ? '+' : ''}${result.ecoChange}, Рейтинг: ${result.appChange >= 0 ? '+' : ''}${result.appChange}`, 'event');

    this.updateStats();
    this.renderMinisters();
    this.renderActiveEnterprises();

    // Проверка конца игры
    const go = game.checkGameOver();
    if (go.over) { this.showGameOver(go.reason); return; }

    // Выборы каждые 12 месяцев
    if (game.isElectionMonth()) {
      this.log('🗳️ Наступило время выборов! Начинаются дебаты...', 'warning');
      game.timerPaused = true;
      setTimeout(() => {
        Debate.open(won => {});
      }, 500);
    }
  },

  _doConsult() {
    const advices = game.consultMinisters();
    if (!advices.length) { this.log('💬 Нет министров для консультации.', 'warning'); return; }
    this.log('💬 Совет министров:', 'event');
    advices.forEach(({ minister, advice }) => {
      this.log(`  • ${minister.post} ${minister.name}: ${advice}`, 'event');
    });
  },

  // ---------- ЗАКОНЫ ----------

  _bindLaws() {
    document.getElementById('law-search').addEventListener('input', e => {
      this.renderLaws(e.target.value);
    });
  },

  renderLaws(filter = '') {
    const container = document.getElementById('laws-list');
    container.innerHTML = '';
    const adopted = game.state?.laws || [];
    const q = filter.toLowerCase();

    LAWS.filter(l => !q || l.name.toLowerCase().includes(q) || l.desc.toLowerCase().includes(q))
      .forEach(law => {
        const isAdopted = adopted.includes(law.id);
        const card = document.createElement('div');
        card.className = `item-card${isAdopted ? ' adopted' : ''}`;
        card.dataset.id = law.id;

        card.innerHTML = `
          <div class="item-card-title">${law.name} ${isAdopted ? '✅' : ''}</div>
          <div class="item-card-desc">${law.desc}</div>
          <div class="item-card-stats">
            <span class="tag tag-cost">💰 ${law.cost}$</span>
            <span class="tag ${law.eco >= 0 ? 'tag-eco-pos' : 'tag-eco-neg'}">📈 ${law.eco >= 0 ? '+' : ''}${law.eco}</span>
            <span class="tag ${law.app >= 0 ? 'tag-app-pos' : 'tag-app-neg'}">📊 ${law.app >= 0 ? '+' : ''}${law.app}</span>
          </div>
          ${!isAdopted ? `<div class="item-card-action"><button class="btn btn-primary" data-law="${law.id}">✅ Принять</button></div>` : ''}
        `;

        if (!isAdopted) {
          card.querySelector('button').addEventListener('click', e => {
            e.stopPropagation();
            const res = game.adoptLaw(law.id);
            if (!res.ok) { this.notify(res.msg); return; }
            this.log(`✅ Принят закон: ${law.name}`, 'success');
            this.updateStats();
            this.renderLaws(filter);
            this.renderActiveLaws();
          });
        }

        container.appendChild(card);
      });
  },

  renderActiveLaws() {
    const container = document.getElementById('active-laws-list');
    const adopted = game.state?.laws || [];
    if (!adopted.length) {
      container.innerHTML = '<p class="empty-hint">Нет принятых законов</p>';
      return;
    }
    container.innerHTML = '';
    adopted.forEach(id => {
      const law = LAWS.find(l => l.id === id);
      if (!law) return;
      const card = document.createElement('div');
      card.className = 'item-card adopted';
      card.innerHTML = `
        <div class="item-card-title">✅ ${law.name}</div>
        <div class="item-card-stats">
          <span class="tag ${law.eco >= 0 ? 'tag-eco-pos' : 'tag-eco-neg'}">📈 ${law.eco >= 0 ? '+' : ''}${law.eco}/мес</span>
          <span class="tag ${law.app >= 0 ? 'tag-app-pos' : 'tag-app-neg'}">📊 ${law.app >= 0 ? '+' : ''}${law.app}/мес</span>
        </div>
      `;
      container.appendChild(card);
    });
  },

  // ---------- ПРЕДПРИЯТИЯ ----------

  _bindEnterprises() {},

  renderEnterprises() {
    const container = document.getElementById('enterprises-build-list');
    container.innerHTML = '';
    ENTERPRISES.forEach(ent => {
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML = `
        <div class="item-card-title">${ent.icon} ${ent.name}</div>
        <div class="item-card-desc">${ent.desc}</div>
        <div class="item-card-stats">
          <span class="tag tag-cost">🏗️ ${ent.cost}$</span>
          <span class="tag tag-eco-pos">+${ent.income}$/мес</span>
          <span class="tag tag-eco-neg">-${ent.upkeep}$/мес</span>
        </div>
        <div class="item-card-action">
          <button class="btn btn-primary" data-ent="${ent.id}">🏗️ Построить</button>
        </div>
      `;
      card.querySelector('button').addEventListener('click', e => {
        e.stopPropagation();
        const res = game.buildEnterprise(ent.id);
        if (!res.ok) { this.notify(res.msg); return; }
        this.log(`🏭 Построено: ${ent.icon} ${ent.name}`, 'success');
        this.updateStats();
        this.renderActiveEnterprises();
        this.renderBuiltEnterprises();
      });
      container.appendChild(card);
    });
    this.renderBuiltEnterprises();
  },

  renderBuiltEnterprises() {
    const container = document.getElementById('enterprises-built-list');
    const built = game.state?.enterprises || [];
    if (!built.length) {
      container.innerHTML = '<p class="empty-hint">Нет построенных предприятий</p>';
      return;
    }
    container.innerHTML = '';
    // Группируем по id
    const counts = {};
    built.forEach(id => counts[id] = (counts[id] || 0) + 1);
    Object.entries(counts).forEach(([id, count]) => {
      const ent = ENTERPRISES.find(e => e.id === id);
      if (!ent) return;
      const card = document.createElement('div');
      card.className = 'item-card adopted';
      card.innerHTML = `
        <div class="item-card-title">${ent.icon} ${ent.name} ${count > 1 ? `×${count}` : ''}</div>
        <div class="item-card-stats">
          <span class="tag tag-eco-pos">+${ent.income * count}$/мес</span>
          <span class="tag tag-eco-neg">-${ent.upkeep * count}$/мес</span>
          <span class="tag tag-app-pos">Чистый: +${(ent.income - ent.upkeep) * count}$</span>
        </div>
      `;
      container.appendChild(card);
    });
  },

  renderActiveEnterprises() {
    const container = document.getElementById('active-enterprises-list');
    const built = game.state?.enterprises || [];
    if (!built.length) {
      container.innerHTML = '<p class="empty-hint">Нет построенных предприятий</p>';
      return;
    }
    const counts = {};
    built.forEach(id => counts[id] = (counts[id] || 0) + 1);
    container.innerHTML = '';
    Object.entries(counts).forEach(([id, count]) => {
      const ent = ENTERPRISES.find(e => e.id === id);
      if (!ent) return;
      const div = document.createElement('div');
      div.className = 'enterprise-active-item';
      div.innerHTML = `
        <span>${ent.icon} ${ent.name}${count > 1 ? ` ×${count}` : ''}</span>
        <span><span class="income">+${ent.income * count}</span> / <span class="upkeep">-${ent.upkeep * count}</span></span>
      `;
      container.appendChild(div);
    });
  },

  // ---------- МИНИСТРЫ ----------

  _bindMinisters() {
    document.getElementById('btn-fire').addEventListener('click', () => {
      const idx = game.selectedMinisterIdx;
      if (idx < 0) { this.notify('Выберите министра для увольнения'); return; }
      const res = game.fireMinister(idx);
      if (!res.ok) { this.notify(res.msg); return; }
      this.log(`❌ Министр ${res.fired.name} уволен. Лояльность остальных снизилась.`, 'warning');
      game.selectedMinisterIdx = -1;
      document.getElementById('minister-detail').innerHTML = '<p class="empty-hint">Выберите министра</p>';
      this.updateStats();
      this.renderMinisters();
    });

    document.getElementById('btn-hire').addEventListener('click', () => {
      const res = game.hireMinister();
      if (!res.ok) { this.notify(res.msg); return; }
      this.log(`✅ Нанят: ${res.minister.post} ${res.minister.name}`, 'success');
      this.updateStats();
      this.renderMinisters();
    });
  },

  renderMinisters() {
    const container = document.getElementById('ministers-list');
    container.innerHTML = '';
    (game.state?.ministers || []).forEach((m, idx) => {
      const card = document.createElement('div');
      card.className = `minister-card${game.selectedMinisterIdx === idx ? ' selected' : ''}`;
      card.innerHTML = `
        <div class="minister-avatar">${m.avatar}</div>
        <div class="minister-info">
          <div class="minister-name">${m.name}</div>
          <div class="minister-post">${m.post}</div>
        </div>
        <div class="minister-bars">
          <div class="minister-bar-row">
            <span class="minister-bar-label">Лояльность</span>
            <div class="minister-bar-bg"><div class="minister-bar-fill loyalty-bar" style="width:${m.loyalty}%"></div></div>
            <span>${m.loyalty}</span>
          </div>
          <div class="minister-bar-row">
            <span class="minister-bar-label">Компетенция</span>
            <div class="minister-bar-bg"><div class="minister-bar-fill competence-bar" style="width:${m.competence}%"></div></div>
            <span>${m.competence}</span>
          </div>
        </div>
      `;
      card.addEventListener('click', () => {
        game.selectedMinisterIdx = idx;
        this.renderMinisters();
        this._showMinisterDetail(m);
      });
      container.appendChild(card);
    });
  },

  _showMinisterDetail(m) {
    const el = document.getElementById('minister-detail');
    const loyaltyColor = m.loyalty > 60 ? 'var(--green)' : m.loyalty > 30 ? 'var(--accent)' : 'var(--red)';
    const compColor = m.competence > 60 ? 'var(--green)' : m.competence > 30 ? 'var(--accent)' : 'var(--red)';
    el.innerHTML = `
      <div style="text-align:center;font-size:3rem;margin-bottom:12px">${m.avatar}</div>
      <div class="detail-row"><span class="detail-label">Имя</span><span class="detail-value">${m.name}</span></div>
      <div class="detail-row"><span class="detail-label">Должность</span><span class="detail-value">${m.post}</span></div>
      <div class="detail-row"><span class="detail-label">Лояльность</span><span class="detail-value" style="color:${loyaltyColor}">${m.loyalty}/100</span></div>
      <div class="detail-row"><span class="detail-label">Компетенция</span><span class="detail-value" style="color:${compColor}">${m.competence}/100</span></div>
      <div style="margin-top:14px;font-size:0.85rem;color:var(--text-dim)">
        ${m.competence > 70 ? '⭐ Высококвалифицированный специалист' : m.competence > 40 ? '👍 Средний уровень компетенции' : '⚠️ Низкая компетенция'}
      </div>
    `;
  },

  // ---------- СЛОТЫ ----------

  _bindSlots() {
    document.getElementById('btn-spin').addEventListener('click', () => Slots.spin());
  },

  // ---------- ДЕБАТЫ ----------

  _bindDebate() {
    document.querySelectorAll('.btn-tactic').forEach(btn => {
      btn.addEventListener('click', () => {
        if (Debate.active) Debate.playRound(btn.dataset.tactic);
      });
    });

    document.getElementById('btn-debate-close').addEventListener('click', () => {
      const won = Debate.playerScore > Debate.oppScore;
      Debate.close(won);
      game.timerPaused = false;
    });
  },

  // ---------- МОДАЛКИ ----------

  _bindModals() {
    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.addEventListener('click', () => this.hideModal(btn.dataset.modal));
    });

    document.getElementById('btn-notify-ok').addEventListener('click', () => this.hideModal('modal-notify'));
    document.getElementById('btn-gameover-restart').addEventListener('click', () => {
      this.hideModal('modal-gameover');
      game.newGame();
      this.updateStats();
      this.renderLaws();
      this.renderEnterprises();
      this.renderMinisters();
      this.renderActiveEnterprises();
      this.renderActiveLaws();
      document.getElementById('event-log').innerHTML = '';
      this.log('🏛️ Новая игра начата!', 'success');
      this._resetTimer();
    });
  },

  showModal(id) {
    document.getElementById('modal-overlay').classList.remove('hidden');
    document.getElementById(id).classList.remove('hidden');
  },

  hideModal(id) {
    document.getElementById(id).classList.add('hidden');
    const anyVisible = document.querySelectorAll('.modal:not(.hidden)').length > 0;
    if (!anyVisible) document.getElementById('modal-overlay').classList.add('hidden');
  },

  notify(msg, title = 'Уведомление') {
    document.getElementById('notify-title').textContent = title;
    document.getElementById('notify-text').textContent = msg;
    this.showModal('modal-notify');
  },

  showGameOver(reason) {
    this._stopTimer();
    document.getElementById('gameover-text').textContent = reason;
    this.showModal('modal-gameover');
  },

  // ---------- СТАТИСТИКА ----------

  updateStats() {
    const s = game.state;
    if (!s) return;

    document.getElementById('val-month').textContent = s.month;
    document.getElementById('val-treasury').textContent = `${s.treasury}$`;
    document.getElementById('val-economy').textContent = s.economy;
    document.getElementById('val-approval').textContent = s.approval;
    document.getElementById('val-opposition').textContent = s.opposition;

    document.getElementById('bar-economy').style.width = `${s.economy}%`;
    document.getElementById('bar-approval').style.width = `${s.approval}%`;
    document.getElementById('bar-opposition').style.width = `${s.opposition}%`;

    // Цвет экономики
    const ecoBar = document.getElementById('bar-economy');
    ecoBar.style.background = s.economy > 60 ? 'var(--green)' : s.economy > 30 ? 'var(--accent)' : 'var(--red)';

    // Цвет казны
    const treasuryEl = document.getElementById('val-treasury');
    treasuryEl.style.color = s.treasury < 200 ? 'var(--red)' : s.treasury < 500 ? 'var(--accent)' : 'var(--accent)';
  },

  // ---------- ЛОГ ----------

  log(msg, type = 'event') {
    const container = document.getElementById('event-log');
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    entry.innerHTML = `<span class="log-time">${time}</span>${msg}`;
    container.appendChild(entry);
    container.scrollTop = container.scrollHeight;
  },

  // ---------- ТАЙМЕР ----------

  _startTimer() {
    this.timeLeft = 90;
    this._stopTimer();
    this.timerInterval = setInterval(() => this._tickTimer(), 1000);
  },

  _stopTimer() {
    if (this.timerInterval) { clearInterval(this.timerInterval); this.timerInterval = null; }
  },

  _resetTimer() {
    this.timeLeft = 90;
    document.getElementById('val-timer').textContent = '1:30';
    document.getElementById('val-timer').classList.remove('timer-urgent');
  },

  _tickTimer() {
    if (game.timerPaused) return;
    this.timeLeft--;
    const mins = Math.floor(this.timeLeft / 60);
    const secs = this.timeLeft % 60;
    const el = document.getElementById('val-timer');
    el.textContent = `${mins}:${String(secs).padStart(2,'0')}`;

    if (this.timeLeft <= 15) el.classList.add('timer-urgent');
    else el.classList.remove('timer-urgent');

    if (this.timeLeft <= 0) {
      this._doNextMonth();
    }
  },
};

// Запуск
document.addEventListener('DOMContentLoaded', () => UI.init());
