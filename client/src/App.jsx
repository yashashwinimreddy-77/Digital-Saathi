import React, { useState, useEffect } from 'react';
import { useLanguage } from './context/LanguageContext';
import { useAuth } from './context/AuthContext';
import { checkServerHealth } from './services/api';

import Header from './components/common/Header';
import EmergencyHelpBar from './components/common/EmergencyHelpBar';
import LanguagePickerModal from './components/common/LanguagePickerModal';
import ServerStatusBanner from './components/common/ServerStatusBanner';
import ErrorBoundary from './components/common/ErrorBoundary';

import HomePage from './pages/HomePage';
import LearnHubPage from './pages/LearnHubPage';
import LessonDetailPage from './pages/LessonDetailPage';
import DictionaryPage from './pages/DictionaryPage';
import AccessibilityPage from './pages/AccessibilityPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import EmergencyPage from './pages/EmergencyPage';
import VoiceSaathiPage from './pages/VoiceSaathiPage';
import PracticeZonePage from './pages/PracticeZonePage';
import CyberShieldPage from './pages/CyberShieldPage';
import CommunityPage from './pages/CommunityPage';
import VideoCoveragePage from './pages/VideoCoveragePage';

export default function App() {
  const { currentLanguage } = useLanguage();
  const { user } = useAuth();

  const [currentRoute, setCurrentRoute] = useState('home');
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [voicePrefill, setVoicePrefill] = useState('');
  const [isServerOnline, setIsServerOnline] = useState(true);

  const verifyServer = async () => {
    const health = await checkServerHealth();
    setIsServerOnline(health.isOnline);
  };

  useEffect(() => {
    verifyServer();
    const interval = setInterval(verifyServer, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, []);

  const navigateTo = (route, param = null) => {
    setCurrentRoute(route);
    if (route === 'voiceSaathi' && typeof param === 'string') {
      setVoicePrefill(param);
    } else if (param && typeof param === 'string') {
      setSelectedLessonId(param);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLesson = (lessonId) => {
    navigateTo('lessonDetail', lessonId);
  };

  return (
    <div className="app-container">
      {/* Elderly-Friendly Header */}
      <Header currentRoute={currentRoute} navigateTo={navigateTo} />

      {/* Main Content Area with Safe Bottom Padding */}
      <main className="page-content" role="main">
        {/* Offline / Server Unreachable Banner */}
        <ServerStatusBanner isOnline={isServerOnline} onRetry={verifyServer} />

        <ErrorBoundary onReset={() => navigateTo('home')}>
          {currentRoute === 'home' && (
            <HomePage navigateTo={navigateTo} />
          )}

          {currentRoute === 'learn' && (
            <LearnHubPage
              onSelectLesson={handleOpenLesson}
              onOpenVideoAdmin={() => navigateTo('videoCoverage')}
            />
          )}

          {currentRoute === 'videoCoverage' && (
            <VideoCoveragePage onBack={() => navigateTo('learn')} />
          )}

          {currentRoute === 'lessonDetail' && (
            <LessonDetailPage
              lessonId={selectedLessonId}
              onBack={() => navigateTo('learn')}
            />
          )}

          {currentRoute === 'dictionary' && (
            <DictionaryPage navigateTo={navigateTo} />
          )}

          {currentRoute === 'accessibility' && (
            <AccessibilityPage />
          )}

          {currentRoute === 'auth' && (
            <AuthPage onLoginSuccess={() => navigateTo('profile')} />
          )}

          {currentRoute === 'profile' && (
            <ProfilePage navigateTo={navigateTo} />
          )}

          {currentRoute === 'emergency' && (
            <EmergencyPage navigateTo={navigateTo} />
          )}

          {currentRoute === 'community' && (
            <CommunityPage navigateTo={navigateTo} />
          )}

          {currentRoute === 'voiceSaathi' && (
            <VoiceSaathiPage
              initialQuery={voicePrefill}
              onConsumeInitialQuery={() => setVoicePrefill('')}
            />
          )}

          {currentRoute === 'practice' && (
            <PracticeZonePage navigateTo={navigateTo} />
          )}

          {currentRoute === 'cyberShield' && (
            <CyberShieldPage navigateTo={navigateTo} />
          )}
        </ErrorBoundary>
      </main>

      {/* Language Picker Modal */}
      <LanguagePickerModal />

      {/* Persistent Red Emergency Bar */}
      <EmergencyHelpBar navigateTo={navigateTo} />
    </div>
  );
}
