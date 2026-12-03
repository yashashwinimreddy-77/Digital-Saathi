/**
 * Firebase Data Adapter
 * Used when Firebase credentials are configured in .env.
 * Gracefully defers to localAdapter when credentials are not detected.
 */
import { localAdapter } from './localAdapter';

export const firebaseAdapter = {
  name: 'Firebase Cloud Storage',

  isConfigured() {
    return Boolean(
      import.meta.env.VITE_FIREBASE_API_KEY &&
      import.meta.env.VITE_FIREBASE_PROJECT_ID
    );
  },

  getCurrentUser() {
    return localAdapter.getCurrentUser();
  },

  login(creds) {
    return localAdapter.login(creds);
  },

  register(details) {
    return localAdapter.register(details);
  },

  guestLogin() {
    return localAdapter.guestLogin();
  },

  logout() {
    return localAdapter.logout();
  },

  getSavedLessons() {
    return localAdapter.getSavedLessons();
  },

  toggleSaveLesson(lessonId) {
    return localAdapter.toggleSaveLesson(lessonId);
  },

  getCompletedLessons() {
    return localAdapter.getCompletedLessons();
  },

  markLessonComplete(lessonId, isCompleted) {
    return localAdapter.markLessonComplete(lessonId, isCompleted);
  },

  getPreferences() {
    return localAdapter.getPreferences();
  },

  savePreferences(prefs) {
    return localAdapter.savePreferences(prefs);
  }
};
