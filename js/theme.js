// theme.js — Applies color themes from settings to CSS custom properties
const Theme = (() => {
  const THEMES = {
    slate: {
      name: 'Slate',
      bg: '#0f172a',
      surface: '#1e293b',
      surfaceAlt: '#334155',
      primary: '#6366f1',
      accent: '#f59e0b',
      text: '#f1f5f9',
      textMuted: '#94a3b8',
      success: '#10b981',
      danger: '#ef4444',
      warning: '#f59e0b',
    },
    forest: {
      name: 'Forest',
      bg: '#0d1f13',
      surface: '#132919',
      surfaceAlt: '#1e3d26',
      primary: '#22c55e',
      accent: '#84cc16',
      text: '#f0fdf4',
      textMuted: '#86efac',
      success: '#22c55e',
      danger: '#ef4444',
      warning: '#f59e0b',
    },
    ocean: {
      name: 'Ocean',
      bg: '#0c1a2e',
      surface: '#0f2847',
      surfaceAlt: '#1a3a5c',
      primary: '#38bdf8',
      accent: '#0ea5e9',
      text: '#f0f9ff',
      textMuted: '#7dd3fc',
      success: '#10b981',
      danger: '#ef4444',
      warning: '#f59e0b',
    },
    ember: {
      name: 'Ember',
      bg: '#1a0a00',
      surface: '#2d1500',
      surfaceAlt: '#3d2000',
      primary: '#f97316',
      accent: '#fbbf24',
      text: '#fff7ed',
      textMuted: '#fdba74',
      success: '#10b981',
      danger: '#ef4444',
      warning: '#fbbf24',
    },
    light: {
      name: 'Light',
      bg: '#f8fafc',
      surface: '#ffffff',
      surfaceAlt: '#f1f5f9',
      primary: '#6366f1',
      accent: '#f59e0b',
      text: '#0f172a',
      textMuted: '#64748b',
      success: '#10b981',
      danger: '#ef4444',
      warning: '#f59e0b',
    },
    custom: { name: 'Custom' },
  };

  function apply(settings) {
    const t = settings.theme === 'custom'
      ? buildCustomTheme(settings.customPrimary, settings.customAccent)
      : (THEMES[settings.theme] || THEMES.slate);

    const r = document.documentElement.style;
    r.setProperty('--bg', t.bg);
    r.setProperty('--surface', t.surface);
    r.setProperty('--surface-alt', t.surfaceAlt);
    r.setProperty('--primary', t.primary);
    r.setProperty('--accent', t.accent);
    r.setProperty('--text', t.text);
    r.setProperty('--text-muted', t.textMuted);
    r.setProperty('--success', t.success);
    r.setProperty('--danger', t.danger);
    r.setProperty('--warning', t.warning);

    // Update store name everywhere
    document.querySelectorAll('[data-store-name]').forEach(el => {
      el.textContent = settings.storeName || 'StockScan';
    });
  }

  function buildCustomTheme(primary, accent) {
    return {
      bg: '#0f172a', surface: '#1e293b', surfaceAlt: '#334155',
      primary, accent,
      text: '#f1f5f9', textMuted: '#94a3b8',
      success: '#10b981', danger: '#ef4444', warning: '#f59e0b',
    };
  }

  function getThemeList() {
    return Object.entries(THEMES).map(([key, t]) => ({ key, name: t.name }));
  }

  return { apply, getThemeList, THEMES };
})();
