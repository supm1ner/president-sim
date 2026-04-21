import { create } from 'zustand';

const SETTINGS_KEY = 'president_settings_v1';

export const THEMES = {
  dark:    { name: 'Тёмная',      bg: '#0d1b2a', bg2: '#1a2b3c', bg3: '#243447', bg4: '#2c3e50', accent: '#f1c40f', accent2: '#e67e22', green: '#2ecc71', red: '#e74c3c', blue: '#3498db', text: '#ecf0f1', dim: '#95a5a6', border: '#2c3e50' },
  ocean:   { name: 'Океан',       bg: '#0a1628', bg2: '#0d2137', bg3: '#0f2d4a', bg4: '#1a3a5c', accent: '#00d4ff', accent2: '#0099cc', green: '#00e676', red: '#ff5252', blue: '#40c4ff', text: '#e0f7fa', dim: '#80cbc4', border: '#1a3a5c' },
  forest:  { name: 'Лес',         bg: '#0a1a0a', bg2: '#122212', bg3: '#1a2e1a', bg4: '#243824', accent: '#76ff03', accent2: '#64dd17', green: '#69f0ae', red: '#ff5252', blue: '#40c4ff', text: '#e8f5e9', dim: '#a5d6a7', border: '#243824' },
  crimson: { name: 'Кровавый',    bg: '#1a0a0a', bg2: '#2a1010', bg3: '#3a1515', bg4: '#4a1a1a', accent: '#ff4444', accent2: '#ff6b35', green: '#69f0ae', red: '#ff1744', blue: '#40c4ff', text: '#fce4ec', dim: '#ef9a9a', border: '#4a1a1a' },
  gold:    { name: 'Золотая',     bg: '#1a1500', bg2: '#2a2200', bg3: '#3a3000', bg4: '#4a3e00', accent: '#ffd700', accent2: '#ffb300', green: '#69f0ae', red: '#ff5252', blue: '#82b1ff', text: '#fff8e1', dim: '#ffe082', border: '#4a3e00' },
};

function loadSettings() {
  try { return { theme: 'dark', difficulty: 'normal', aiKey: '', aiModel: 'openai/gpt-4o-mini', ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; }
  catch { return { theme: 'dark', difficulty: 'normal', aiKey: '', aiModel: 'openai/gpt-4o-mini' }; }
}

export const useSettingsStore = create((set, get) => ({
  ...loadSettings(),

  setTheme: (theme) => {
    set({ theme });
    get()._save();
    applyTheme(theme);
  },

  setDifficulty: (difficulty) => {
    set({ difficulty });
    get()._save();
  },

  setAiKey: (aiKey) => {
    set({ aiKey });
    get()._save();
  },

  setAiModel: (aiModel) => {
    set({ aiModel });
    get()._save();
  },

  _save: () => {
    const { theme, difficulty, aiKey, aiModel } = get();
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ theme, difficulty, aiKey, aiModel }));
  },

  init: () => {
    applyTheme(get().theme);
  },
}));

export function applyTheme(themeId) {
  const t = THEMES[themeId] || THEMES.dark;
  const root = document.documentElement;
  Object.entries(t).forEach(([k, v]) => {
    if (k !== 'name') root.style.setProperty(`--${k}`, v);
  });
}
