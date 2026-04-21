/**
 * Единое хранилище данных через localStorage.
 * Структура JSON:
 * {
 *   accounts: { [username]: { username, passwordHash, avatar, createdAt, stats, saves } },
 *   session: { username } | null
 * }
 */

const ROOT_KEY = 'president_db';

function load() {
  try {
    return JSON.parse(localStorage.getItem(ROOT_KEY) || 'null') || { accounts: {}, session: null };
  } catch {
    return { accounts: {}, session: null };
  }
}

function save(db) {
  localStorage.setItem(ROOT_KEY, JSON.stringify(db));
}

// ── Аккаунты ──────────────────────────────────────────────────

export function getDB() { return load(); }

export function registerUser(username, password) {
  const db = load();
  const name = username.trim();
  if (name.length < 3) return { ok: false, msg: 'Имя минимум 3 символа' };
  if (!/^[a-zA-Zа-яА-ЯёЁ0-9_]+$/.test(name)) return { ok: false, msg: 'Только буквы, цифры и _' };
  if (db.accounts[name]) return { ok: false, msg: 'Пользователь уже существует' };

  const AVATARS = ['👨‍💼','👩‍💼','🧑‍💼','👨‍⚖️','👩‍⚖️','🧑‍⚖️','🎩','👑'];
  db.accounts[name] = {
    username: name,
    passwordHash: btoa(unescape(encodeURIComponent(password))),
    avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
    createdAt: new Date().toLocaleDateString('ru'),
    stats: { gamesPlayed: 0, bestMonth: 0, bestApproval: 0, totalLaws: 0 },
    saves: {},
  };
  db.session = { username: name };
  save(db);
  return { ok: true, user: publicUser(db.accounts[name]) };
}

export function loginUser(username, password) {
  const db = load();
  const name = username.trim();
  const user = db.accounts[name];
  if (!user) return { ok: false, msg: 'Пользователь не найден' };
  const hash = btoa(unescape(encodeURIComponent(password)));
  if (user.passwordHash !== hash) return { ok: false, msg: 'Неверный пароль' };
  db.session = { username: name };
  save(db);
  return { ok: true, user: publicUser(user) };
}

export function logoutUser() {
  const db = load();
  db.session = null;
  save(db);
}

export function getCurrentUser() {
  const db = load();
  if (!db.session) return null;
  const user = db.accounts[db.session.username];
  return user ? publicUser(user) : null;
}

function publicUser(u) {
  return { username: u.username, avatar: u.avatar, createdAt: u.createdAt, stats: { ...u.stats } };
}

// ── Статистика ────────────────────────────────────────────────

export function updateUserStats(username, gameState) {
  const db = load();
  const user = db.accounts[username];
  if (!user) return;
  user.stats.gamesPlayed += 1;
  user.stats.bestMonth    = Math.max(user.stats.bestMonth,   gameState.month);
  user.stats.bestApproval = Math.max(user.stats.bestApproval, gameState.approval);
  user.stats.totalLaws   += gameState.adoptedLaws?.length || 0;
  save(db);
  return { ...user.stats };
}

// ── Сохранения игры (привязаны к аккаунту) ───────────────────

export function saveGameForUser(username, slotKey, gameState) {
  const db = load();
  const user = db.accounts[username];
  if (!user) return false;
  if (!user.saves) user.saves = {};
  user.saves[slotKey] = {
    name: slotKey,
    date: new Date().toLocaleString('ru'),
    month: gameState.month,
    approval: gameState.approval,
    economy: gameState.economy,
    treasury: gameState.treasury,
    state: gameState,
  };
  save(db);
  return true;
}

export function loadSavesForUser(username) {
  const db = load();
  return db.accounts[username]?.saves || {};
}

export function deleteSaveForUser(username, slotKey) {
  const db = load();
  const user = db.accounts[username];
  if (!user?.saves) return;
  delete user.saves[slotKey];
  save(db);
}

// ── Гостевые сохранения (без аккаунта) ───────────────────────

const GUEST_KEY = 'president_guest_saves';

export function saveGameGuest(slotKey, gameState) {
  try {
    const saves = JSON.parse(localStorage.getItem(GUEST_KEY) || '{}');
    saves[slotKey] = {
      name: slotKey,
      date: new Date().toLocaleString('ru'),
      month: gameState.month,
      approval: gameState.approval,
      economy: gameState.economy,
      treasury: gameState.treasury,
      state: gameState,
    };
    localStorage.setItem(GUEST_KEY, JSON.stringify(saves));
    return true;
  } catch { return false; }
}

export function loadGuestSaves() {
  try { return JSON.parse(localStorage.getItem(GUEST_KEY) || '{}'); }
  catch { return {}; }
}

export function deleteGuestSave(slotKey) {
  const saves = loadGuestSaves();
  delete saves[slotKey];
  localStorage.setItem(GUEST_KEY, JSON.stringify(saves));
}

// ── Таблица лидеров ───────────────────────────────────────────

export function getLeaderboard() {
  const db = load();
  return Object.values(db.accounts)
    .map(u => ({ username: u.username, avatar: u.avatar, ...u.stats }))
    .sort((a, b) => b.bestMonth - a.bestMonth)
    .slice(0, 10);
}

// ── Экспорт / импорт JSON ─────────────────────────────────────

export function exportAccountJSON(username) {
  const db = load();
  const user = db.accounts[username];
  if (!user) return null;
  const data = { username: user.username, avatar: user.avatar, createdAt: user.createdAt, stats: user.stats, saves: user.saves || {} };
  return JSON.stringify(data, null, 2);
}

export function importAccountJSON(jsonStr) {
  try {
    const data = JSON.parse(jsonStr);
    if (!data.username) return { ok: false, msg: 'Неверный формат файла' };
    const db = load();
    // Мержим сохранения, не трогаем пароль
    if (db.accounts[data.username]) {
      db.accounts[data.username].saves = { ...db.accounts[data.username].saves, ...data.saves };
      db.accounts[data.username].stats = data.stats;
    }
    save(db);
    return { ok: true };
  } catch { return { ok: false, msg: 'Ошибка парсинга JSON' }; }
}
