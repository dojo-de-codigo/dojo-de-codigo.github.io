/**
 * Adaptador seguro para localStorage (resiliente a modo privado ou storage bloqueado).
 */
export const storageService = {
  getJson(key, fallback = null) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },

  setJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignora falhas de cota ou bloqueio de storage
    }
  },

  getText(key, fallback = "") {
    try {
      const val = window.localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch {
      return fallback;
    }
  },

  setText(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      // Ignora
    }
  },
};
