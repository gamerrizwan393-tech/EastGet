import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import { DownloaderPage } from './pages/DownloaderPage';
import { ToolsPage } from './pages/ToolsPage';
import { AuthPages } from './pages/AuthPages';
import { HistoryPage } from './pages/HistoryPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';
import {
  ContactPage,
  FaqPage,
  MaintenancePage,
  NotFoundPage,
  PolicyPage,
} from './pages/InfoAndStatePages';

const RouterView: React.FC = () => {
  const { route, routeParam } = useApp();

  switch (route) {
    case 'home':
      return <HomePage />;
    case 'downloader':
      return <DownloaderPage />;
    case 'downloader-youtube':
      return <DownloaderPage forcedPlatform="youtube" />;
    case 'downloader-facebook':
      return <DownloaderPage forcedPlatform="facebook" />;
    case 'downloader-tiktok':
      return <DownloaderPage forcedPlatform="tiktok" />;
    case 'downloader-instagram':
      return <DownloaderPage forcedPlatform="instagram" />;
    case 'tools':
      return <ToolsPage />;
    case 'tool-detail':
      return <ToolsPage activeSlug={routeParam} />;
    case 'history':
      return <HistoryPage />;
    case 'favorites':
      return <HistoryPage favoritesOnly />;
    case 'profile':
      return <ProfilePage />;
    case 'profile-edit':
      return <ProfilePage initialTab="account" />;
    case 'settings':
      return <ProfilePage initialTab="appearance" />;
    case 'login':
      return <AuthPages mode="login" />;
    case 'signup':
      return <AuthPages mode="signup" />;
    case 'forgot-password':
      return <AuthPages mode="forgot-password" />;
    case 'verify-email':
      return <AuthPages mode="verify-email" />;
    case 'admin-login':
      return <AuthPages mode="admin-login" />;
    case 'admin':
      return <AdminPage />;
    case 'contact':
      return <ContactPage />;
    case 'faq':
      return <FaqPage />;
    case 'privacy':
      return <PolicyPage type="privacy" />;
    case 'terms':
      return <PolicyPage type="terms" />;
    case 'maintenance':
      return <MaintenancePage />;
    case '404':
    default:
      return <NotFoundPage />;
  }
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Layout>
          <RouterView />
        </Layout>
      </AppProvider>
    </ErrorBoundary>
  );
}
