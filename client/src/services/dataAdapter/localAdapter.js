/**
 * Local Data Adapter (Demo Mode)
 * Uses localStorage to persist user authentication, saved lessons, and learning progress.
 * Requires ZERO Firebase or cloud setup!
 */

import { translate, DEFAULT_LANGUAGE } from '../../i18n';

function getLang() {
  try {
    return (typeof localStorage !== 'undefined' && localStorage.getItem('digital_saathi_lang')) || DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

const STORAGE_KEYS = {
  USER: 'digital_saathi_user',
  SAVED_LESSONS: 'digital_saathi_saved_lessons',
  COMPLETED_LESSONS: 'digital_saathi_completed_lessons',
  PREFERENCES: 'digital_saathi_preferences'
};

export const localAdapter = {
  name: 'Local Demo Storage',

  getCurrentUser() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  login({ phone, password }) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const l = getLang();
        if (!phone || phone.trim().length < 4) {
          return reject(new Error(translate('authInvalidPhoneError', l)));
        }
        const user = {
          id: `local-user-${phone.slice(-4)}`,
          phone,
          name: phone === '9999999999'
            ? translate('authAdminDefaultName', l)
            : translate('authLearnerPhoneName', l, { digits: phone.slice(-4) }),
          role: phone === '9999999999' ? 'admin' : 'elderly',
          createdAt: new Date().toISOString()
        };
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
        resolve(user);
      }, 100);
    });
  },

  register({ name, phone, password, role = 'elderly' }) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const l = getLang();
        if (!name || name.trim().length === 0) {
          return reject(new Error(translate('authEnterNameError', l)));
        }
        if (!phone || phone.trim().length < 4) {
          return reject(new Error(translate('authInvalidMobileError', l)));
        }
        const user = {
          id: `local-user-${Date.now()}`,
          name: name.trim(),
          phone: phone.trim(),
          role,
          createdAt: new Date().toISOString()
        };
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
        resolve(user);
      }, 100);
    });
  },

  guestLogin() {
    const l = getLang();
    const guestUser = {
      id: 'guest-elderly-user',
      name: translate('guestMode', l),
      phone: '',
      role: 'elderly',
      isGuest: true,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(guestUser));
    return Promise.resolve(guestUser);
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.USER);
    return Promise.resolve();
  },

  getSavedLessons() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SAVED_LESSONS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  toggleSaveLesson(lessonId) {
    const list = this.getSavedLessons();
    const index = list.indexOf(lessonId);
    let updated;
    if (index >= 0) {
      updated = list.filter(id => id !== lessonId);
    } else {
      updated = [...list, lessonId];
    }
    localStorage.setItem(STORAGE_KEYS.SAVED_LESSONS, JSON.stringify(updated));
    return updated;
  },

  getCompletedLessons() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.COMPLETED_LESSONS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  markLessonComplete(lessonId, isCompleted = true) {
    const list = this.getCompletedLessons();
    const exists = list.includes(lessonId);
    let updated;
    if (isCompleted && !exists) {
      updated = [...list, lessonId];
    } else if (!isCompleted && exists) {
      updated = list.filter(id => id !== lessonId);
    } else {
      updated = list;
    }
    localStorage.setItem(STORAGE_KEYS.COMPLETED_LESSONS, JSON.stringify(updated));
    return updated;
  },

  getPreferences() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
      return data ? JSON.parse(data) : { fontSize: 'A', highContrast: false, voiceSpeed: 'normal' };
    } catch {
      return { fontSize: 'A', highContrast: false, voiceSpeed: 'normal' };
    }
  },

  savePreferences(prefs) {
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
  }
};
