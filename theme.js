/**
 * theme.js — Theme Management
 * Handles saved theme preference (localStorage), OS preference fallback,
 * accessible toggle syncing, and transition-free initial apply.
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'pr-theme';
  const ATTR = 'data-theme';
  const DARK = 'dark';
  const LIGHT = 'light';

  function getSystemPref() {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? DARK : LIGHT;
    } catch (_) {
      return DARK;
    }
  }

  function getStoredTheme() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === DARK || value === LIGHT ? value : null;
    } catch (_) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (_) {}
  }

  function getActiveTheme() {
    const value = document.documentElement.getAttribute(ATTR);
    if (value === DARK || value === LIGHT) return value;
    return getStoredTheme() || getSystemPref();
  }

  function applyTheme(theme, animated) {
    const root = document.documentElement;
    if (!animated) root.classList.add('no-theme-transition');
    root.setAttribute(ATTR, theme);
    if (!animated) {
      void root.offsetHeight;
      root.classList.remove('no-theme-transition');
    }
  }

  function syncToggleButton(button, currentTheme) {
    if (!button) return;
    const isDark = currentTheme === DARK;
    button.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    button.setAttribute('aria-pressed', String(isDark));
  }

  function init() {
    document.documentElement.classList.remove('theme-loading-root');
    const button = document.getElementById('theme-toggle');
    const currentTheme = getActiveTheme();

    applyTheme(currentTheme, false);
    syncToggleButton(button, currentTheme);

    if (!button) return;

    button.addEventListener('click', () => {
      const active = getActiveTheme();
      const next = active === DARK ? LIGHT : DARK;
      applyTheme(next, true);
      saveTheme(next);
      syncToggleButton(button, next);
      document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: next } }));
    });

    if (window.matchMedia) {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = (e) => {
        if (!getStoredTheme()) {
          const next = e.matches ? DARK : LIGHT;
          applyTheme(next, true);
          syncToggleButton(button, next);
        }
      };
      if (typeof media.addEventListener === 'function') {
        media.addEventListener('change', onChange);
      } else if (typeof media.addListener === 'function') {
        media.addListener(onChange);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
