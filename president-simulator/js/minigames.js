// ============================================================
// MINIGAMES — слот-машина и дебаты
// ============================================================

const Slots = {
  spinning: false,

  open() {
    const s = game.state;
    document.getElementById('slot-balance').textContent = s.treasury;
    document.getElementById('slot-result').textContent = '';
    document.getElementById('slot-result').className = 'slot-result';
    UI.showModal('modal-slots');
  },

  async spin() {
    if (this.spinning) return;
    const bet = parseInt(document.getElementById('slot-bet').value) || 50;
    if (bet < 10) return UI.notify('Минимальная ставка — 10$');

    const res = game.spinSlots(bet);
    if (!res.ok) return UI.notify(res.msg);

    this.spinning = true;
    document.getElementById('btn-spin').disabled = true;

    // Анимация прокрутки
    const reels = [0,1,2].map(i => document.getElementById(`reel-${i}`));
    const symbols = ['🍒','🍋','🍊','⭐','💎','🔔'];

    reels.forEach(r => r.classList.add('spinning'));

    for (let i = 0; i < 15; i++) {
      reels.forEach(r => r.textContent = symbols[Math.floor(Math.random() * symbols.length)]);
      await sleep(60);
    }

    // Финальный результат
    reels.forEach((r, i) => {
      r.classList.remove('spinning');
      r.textContent = res.result[i];
    });

    const resultEl = document.getElementById('slot-result');
    if (res.win > 0) {
      resultEl.textContent = res.win >= bet * 5 ? `🎉 ДЖЕКПОТ! +${res.win}$` : `✨ Выигрыш: +${res.win}$`;
      resultEl.className = 'slot-result win';
      UI.log(`🎰 Слоты: выигрыш ${res.win}$`, 'success');
    } else {
      resultEl.textContent = '😔 Не повезло в этот раз';
      resultEl.className = 'slot-result lose';
      UI.log(`🎰 Слоты: проигрыш ${bet}$`, 'warning');
    }

    document.getElementById('slot-balance').textContent = game.state.treasury;
    UI.updateStats();

    this.spinning = false;
    document.getElementById('btn-spin').disabled = false;
  },
};

const Debate = {
  round: 0,
  maxRounds: 3,
  playerScore: 0,
  oppScore: 0,
  active: false,
  onComplete: null,

  open(onComplete) {
    this.round = 0;
    this.playerScore = 0;
    this.oppScore = 0;
    this.active = true;
    this.onComplete = onComplete || null;

    document.getElementById('debate-player-score').textContent = '0';
    document.getElementById('debate-opp-score').textContent = '0';
    document.getElementById('debate-result').textContent = '';
    document.getElementById('debate-final').classList.add('hidden');
    document.getElementById('debate-tactics').classList.remove('hidden');
    document.getElementById('debate-round-label').textContent = `Раунд 1 / ${this.maxRounds}`;

    document.querySelectorAll('.btn-tactic').forEach(b => b.disabled = false);
    UI.showModal('modal-debate');
    this._nextRound();
  },

  _nextRound() {
    this.round++;
    if (this.round > this.maxRounds) {
      this._end();
      return;
    }
    document.getElementById('debate-round-label').textContent = `Раунд ${this.round} / ${this.maxRounds}`;
    document.getElementById('debate-result').textContent = 'Выберите тактику...';
    document.querySelectorAll('.btn-tactic').forEach(b => b.disabled = false);
  },

  playRound(playerTactic) {
    document.querySelectorAll('.btn-tactic').forEach(b => b.disabled = true);

    const res = game.playDebateRound(playerTactic, this.round);
    const icons = { 'Логика': '🧠', 'Агрессия': '⚔️', 'Популизм': '🗣️' };

    let roundText = `Вы: ${icons[res.playerTactic]} ${res.playerTactic}  vs  Оппонент: ${icons[res.oppTactic]} ${res.oppTactic}\n`;

    if (res.winner === 'player') {
      this.playerScore++;
      roundText += '✅ Вы выиграли раунд!';
    } else if (res.winner === 'opponent') {
      this.oppScore++;
      roundText += '❌ Оппонент выиграл раунд';
    } else {
      roundText += '🤝 Ничья';
    }

    document.getElementById('debate-result').textContent = roundText;
    document.getElementById('debate-player-score').textContent = this.playerScore;
    document.getElementById('debate-opp-score').textContent = this.oppScore;

    setTimeout(() => this._nextRound(), 1600);
  },

  _end() {
    this.active = false;
    const won = this.playerScore > this.oppScore;
    game.applyDebateResult(won);

    const finalEl = document.getElementById('debate-final-text');
    if (won) {
      finalEl.textContent = `🎉 Вы победили в дебатах! (${this.playerScore}:${this.oppScore}) — Переизбраны!`;
      finalEl.className = 'win';
      UI.log('🗳️ Победа в дебатах! Переизбраны на новый срок.', 'success');
    } else {
      finalEl.textContent = `😞 Вы проиграли дебаты (${this.playerScore}:${this.oppScore}) — Не переизбраны.`;
      finalEl.className = 'lose';
      UI.log('❌ Поражение в дебатах. Вы покидаете пост.', 'danger');
    }

    document.getElementById('debate-tactics').classList.add('hidden');
    document.getElementById('debate-final').classList.remove('hidden');

    if (this.onComplete) this.onComplete(won);
  },

  close(won) {
    UI.hideModal('modal-debate');
    if (!won) {
      setTimeout(() => UI.showGameOver('Вы проиграли выборы и покидаете президентский пост.'), 300);
    } else {
      UI.updateStats();
    }
  },
};

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
