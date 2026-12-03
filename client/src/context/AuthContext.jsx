import React, { createContext, useContext, useState, useEffect } from 'react';
import { dataAdapter } from '../services/dataAdapter/dataAdapter';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedLessons, setSavedLessons] = useState([]);
  const [completedLessons, setCompletedLessons] = useState([]);

  useEffect(() => {
    // Check initial user and stored lessons
    const current = dataAdapter.getCurrentUser();
    setUser(current);
    setSavedLessons(dataAdapter.getSavedLessons());
    setCompletedLessons(dataAdapter.getCompletedLessons());
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const loggedIn = await dataAdapter.login(credentials);
    setUser(loggedIn);
    return loggedIn;
  };

  const register = async (details) => {
    const newUser = await dataAdapter.register(details);
    setUser(newUser);
    return newUser;
  };

  const guestLogin = async () => {
    const guest = await dataAdapter.guestLogin();
    setUser(guest);
    return guest;
  };

  const logout = async () => {
    await dataAdapter.logout();
    setUser(null);
  };

  const toggleSave = (lessonId) => {
    const updated = dataAdapter.toggleSaveLesson(lessonId);
    setSavedLessons([...updated]);
    return updated.includes(lessonId);
  };

  const toggleComplete = (lessonId, forceStatus) => {
    const isCurrently = completedLessons.includes(lessonId);
    const newStatus = forceStatus !== undefined ? forceStatus : !isCurrently;
    const updated = dataAdapter.markLessonComplete(lessonId, newStatus);
    setCompletedLessons([...updated]);
    return newStatus;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isGuest: Boolean(user?.isGuest),
        isAdmin: user?.role === 'admin',
        isVolunteer: user?.role === 'volunteer',
        savedLessons,
        completedLessons,
        login,
        register,
        guestLogin,
        logout,
        toggleSave,
        toggleComplete,
        isSaved: (id) => savedLessons.includes(id),
        isCompleted: (id) => completedLessons.includes(id)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
