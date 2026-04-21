import { create } from 'zustand';
import {
  registerUser, loginUser, logoutUser, getCurrentUser,
  updateUserStats, saveGameForUser, loadSavesForUser,
  deleteSaveForUser, saveGameGuest, loadGuestSaves,
  deleteGuestSave, getLeaderboard, exportAccountJSON, importAccountJSON,
} from '../services/storage';

export const useAccountStore = create((set, get) => ({
  currentUser: getCurrentUser(),   // null | { username, avatar, createdAt, stats }

  // ── Регистрация ───────────────────────────────────────────
  register: (username, password) => {
    const res = registerUser(username, password);
    if (res.ok) set({ currentUser: res.user });
    return res;
  },

  // ── Вход ─────────────────────────────────────────────────
  login: (username, password) => {
    const res = loginUser(username, password);
    if (res.ok) set({ currentUser: res.user });
    return res;
  },

  // ── Выход ─────────────────────────────────────────────────
  logout: () => {
    logoutUser();
    set({ currentUser: null });
  },

  // ── Обновить статистику после игры ────────────────────────
  updateStats: (gameState) => {
    const { currentUser } = get();
    if (!currentUser) return;
    const newStats = updateUserStats(currentUser.username, gameState);
    if (newStats) set({ currentUser: { ...currentUser, stats: newStats } });
  },

  // ── Сохранения ────────────────────────────────────────────
  saveGame: (slotKey, gameState) => {
    const { currentUser } = get();
    if (currentUser) return saveGameForUser(currentUser.username, slotKey, gameState);
    return saveGameGuest(slotKey, gameState);
  },

  getSaves: () => {
    const { currentUser } = get();
    if (currentUser) return loadSavesForUser(currentUser.username);
    return loadGuestSaves();
  },

  deleteSave: (slotKey) => {
    const { currentUser } = get();
    if (currentUser) deleteSaveForUser(currentUser.username, slotKey);
    else deleteGuestSave(slotKey);
  },

  // ── Таблица лидеров ───────────────────────────────────────
  getLeaderboard,

  // ── Экспорт / импорт ─────────────────────────────────────
  exportJSON: () => {
    const { currentUser } = get();
    if (!currentUser) return null;
    return exportAccountJSON(currentUser.username);
  },

  importJSON: (jsonStr) => {
    const res = importAccountJSON(jsonStr);
    return res;
  },
}));
