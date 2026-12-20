import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import OfflineBanner from './components/OfflineBanner.jsx';
import VoiceAssistant from './components/VoiceAssistant.jsx';
import LocationSearchModal from './components/LocationSearchModal.jsx';
import OnboardingModal from './components/OnboardingModal.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CropIntelligence from './pages/CropIntelligence.jsx';
import WeatherForecast from './pages/WeatherForecast.jsx';
import Alerts from './pages/Alerts.jsx';
import MarketPrices from './pages/MarketPrices.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import FamilyGuardian from './pages/FamilyGuardian.jsx';
import Reports from './pages/Reports.jsx';
import MyFields from './pages/MyFields.jsx';
import Settings from './pages/Settings.jsx';
import About from './pages/About.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { useLanguage } from './context/LanguageContext.jsx';
import { useToast } from './context/ToastContext.jsx';
import { loadActiveLocation, saveActiveLocation } from './services/locationService.js';
import { fetchOpenMeteoWeather } from './services/weatherService.js';
import { evaluateAllCrops } from './services/cropRiskEngine.js';
import { evaluateFieldPriority } from './services/fieldPriorityEngine.js';
import {
  IS_LIVE_BACKEND_CONFIGURED,
  fetchBackendAlerts,
  fetchBackendFarmers,
  fetchBackendFields,
  fetchFieldReports,
} from './services/api.js';
import { loadFields } from './services/fieldsService.js';
import { loadFarmers } from './services/familyService.js';
import { loadCommunityAlerts } from './services/communityService.js';
import {
  generateIntelligentAlerts,
  loadAckIds,
  loadReadIds,
  saveAckId,
  saveReadIds,
} from './services/alertsEngine.js';
import {
  loadNotificationPrefs,
  saveNotificationPrefs,
} from './services/notificationService.js';
import { createReport, loadReports } from './services/reportsService.js';

function getInitialTabFromPath() {
  if (typeof window !== 'undefined' && window.location.pathname === '/admin') {
    return 'admin';
  }
  return 'dashboard';
}

function FieldFrostShell() {
  const { user, isAdmin, logout } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const isLiveBackend = IS_LIVE_BACKEND_CONFIGURED;

  const [activeTab, setActiveTab] = useState(getInitialTabFromPath);
  const [selectedCropId, setSelectedCropId] = useState('paddy');

  const [activeLocation, setActiveLocation] = useState(() => loadActiveLocation());
  const [weatherPayload, setWeatherPayload] = useState({
    dataSource: 'unavailable',
    weather: null,
    forecast: [],
    hourlyForecast: [],
    fetchedAt: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  const [voiceOpen, setVoiceOpen] = useState(false);
  const [villageModalOpen, setVillageModalOpen] = useState(false);
  const [villageInitialQuery, setVillageInitialQuery] = useState('');
  const [showOnboarding, setShowOnboarding] = useState(false);

  const [farmers, setFarmers] = useState(() => (isLiveBackend ? [] : loadFarmers()));
  const [liveFields, setLiveFields] = useState([]);
  const [liveAlerts, setLiveAlerts] = useState([]);
  const [liveCommunityReports, setLiveCommunityReports] = useState([]);
  const [liveSummaryHasMore, setLiveSummaryHasMore] = useState({
    fields: false,
    farmers: false,
    alerts: false,
  });
  const [liveStatsLoading, setLiveStatsLoading] = useState(isLiveBackend);
  const [liveStatsError, setLiveStatsError] = useState('');
  const [ackIds, setAckIds] = useState(() => loadAckIds());
  const [readIds, setReadIds] = useState(() => loadReadIds());
  const [notificationPrefs, setNotificationPrefs] = useState(() =>
    loadNotificationPrefs()
  );

  // Sync browser back/forward navigation with custom state-based tabs (including /admin)
  useEffect(() => {
    const handlePopState = () => {
      setActiveTab(getInitialTabFromPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const loadLiveSummary = useCallback(async () => {
    if (!isLiveBackend) return;
    setLiveStatsLoading(true);
    setLiveStatsError('');
    try {
      const [fieldsRes, farmersRes, alertsRes, reportsRes] = await Promise.all([
        fetchBackendFields({ limit: 50 }),
        fetchBackendFarmers({ limit: 50 }),
        fetchBackendAlerts({ limit: 50 }),
        fetchFieldReports({ limit: 50 }),
      ]);
      setLiveFields(fieldsRes.fields || []);
      setFarmers(farmersRes.farmers || []);
      setLiveAlerts(alertsRes.alerts || []);
      setLiveCommunityReports(reportsRes.reports || []);
      setLiveSummaryHasMore({
        fields: Boolean(fieldsRes.nextToken),
        farmers: Boolean(farmersRes.nextToken),
        alerts: Boolean(alertsRes.nextToken),
      });
    } catch (err) {
      setLiveStatsError(
        err?.userMessage || err?.message || 'Unable to load live account summary.'
      );
    } finally {
      setLiveStatsLoading(false);
    }
  }, [isLiveBackend]);

  useEffect(() => {
    if (isLiveBackend) {
      loadLiveSummary();
    } else {
      setFarmers(loadFarmers());
      setLiveStatsLoading(false);
      setLiveStatsError('');
    }
  }, [isLiveBackend, loadLiveSummary]);

  useEffect(() => {
    const goOnline = () => {
      setIsOffline(false);
      showToast('Back online.', 'success');
    };
    const goOffline = () => {
      setIsOffline(true);
      showToast(t('offlineTitle'), 'warning');
    };
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, [showToast, t]);

  const loadWeather = useCallback(async (loc, { silent = false } = {}) => {
    if (silent) setIsRefreshing(true);
    else setIsLoading(true);
    const res = await fetchOpenMeteoWeather(loc);
    setWeatherPayload(res);
    setIsLoading(false);
    setIsRefreshing(false);
    return res;
  }, []);

  useEffect(() => {
    loadWeather(activeLocation);
  }, [activeLocation, loadWeather]);

  const evaluatedCrops = useMemo(
    () => evaluateAllCrops(weatherPayload.weather, weatherPayload.forecast),
    [weatherPayload.weather, weatherPayload.forecast]
  );

  const mergedData = useMemo(
    () => ({
      ...weatherPayload,
      activeLocation,
      crops: evaluatedCrops,
    }),
    [weatherPayload, activeLocation, evaluatedCrops]
  );

  const fields = isLiveBackend ? liveFields : loadFields();
  const communityAlerts = isLiveBackend ? liveCommunityReports : loadCommunityAlerts();
  const fieldPriorities = useMemo(
    () => evaluateFieldPriority(fields, weatherPayload),
    [fields, weatherPayload]
  );

  const intelligentAlerts = useMemo(
    () =>
      generateIntelligentAlerts({
        weatherPayload,
        fieldPriorities,
        communityAlerts,
        activeLocation,
        ackIds,
        readIds,
      }),
    [weatherPayload, fieldPriorities, communityAlerts, activeLocation, ackIds, readIds]
  );

  const effectiveAlerts = isLiveBackend ? liveAlerts : intelligentAlerts;
  const unreadCount = effectiveAlerts.filter((a) => !a.read && !a.acknowledged).length;

  const handleMarkRead = (id) => {
    const next = new Set(readIds);
    next.add(id);
    setReadIds(saveReadIds(next));
  };

  const handleMarkAllRead = () => {
    const next = new Set(readIds);
    intelligentAlerts.forEach((a) => next.add(a.id));
    setReadIds(saveReadIds(next));
    showToast('All alerts marked as read.', 'success');
  };

  const handleAcknowledge = (id) => {
    setAckIds(saveAckId(id));
    handleMarkRead(id);
    showToast('Alert acknowledged.', 'info');
  };

  const handleConfirmLocation = (loc) => {
    setActiveLocation(saveActiveLocation(loc));
  };

  const handleRefresh = async () => {
    const res = await loadWeather(activeLocation, { silent: true });
    if (res.dataSource === 'live') {
      showToast(`Live weather updated for ${activeLocation.name}.`, 'success');
    } else if (res.dataSource === 'cached') {
      showToast('Showing cached weather (could not reach live API).', 'warning');
    } else {
      showToast('Weather is currently unavailable.', 'error');
    }
  };

  const handleOpenVillageSearch = (initialQuery = '') => {
    setVillageInitialQuery(initialQuery);
    setVoiceOpen(false);
    setVillageModalOpen(true);
  };

  const handleDraftFieldReport = (draft) => {
    const existing = loadReports();
    createReport(existing, {
      crop: selectedCropId[0].toUpperCase() + selectedCropId.slice(1),
      category: draft.category || 'Waterlogging',
      severity: 'Moderate',
      location: draft.location || activeLocation.fullLabel,
      minTempC: weatherPayload.weather?.minTempC ?? '',
      humidityPercent: weatherPayload.weather?.humidityPercent ?? '',
      description: draft.description,
    });
    showToast('Draft observation saved to Field Reports.', 'success');
    handleNavigate('reports');
  };

  const handleNavigate = (tab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const targetPath = tab === 'admin' ? '/admin' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await logout();
    if (typeof window !== 'undefined' && window.location.pathname === '/admin') {
      window.history.replaceState({}, '', '/');
    }
    showToast('Signed out successfully.', 'info');
  };

  const renderContent = () => {
    if (activeTab === 'admin') {
      return (
        <ProtectedRoute role="admin">
          <AdminDashboard />
        </ProtectedRoute>
      );
    }

    if (activeTab === 'family') {
      return (
        <FamilyGuardian
          farmers={farmers}
          onUpdateFarmers={setFarmers}
          fields={fields}
          weatherPayload={weatherPayload}
          onNavigate={handleNavigate}
          onDataChanged={isLiveBackend ? loadLiveSummary : undefined}
        />
      );
    }

    if (activeTab === 'alerts') {
      return (
        <Alerts
          alerts={intelligentAlerts}
          communityAlerts={communityAlerts}
          weatherPayload={weatherPayload}
          activeLocation={activeLocation}
          fields={fields}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
          onAcknowledge={handleAcknowledge}
          onDataChanged={isLiveBackend ? loadLiveSummary : undefined}
        />
      );
    }

    if (activeTab === 'reports') return <Reports />;
    if (activeTab === 'about') return <About />;
    if (activeTab === 'settings') {
      return (
        <Settings
          notificationPrefs={notificationPrefs}
          onUpdateNotificationPrefs={(next) =>
            setNotificationPrefs(saveNotificationPrefs(next))
          }
          activeLocation={activeLocation}
          onOpenVillageSearch={() => handleOpenVillageSearch('')}
          onLogout={handleLogout}
        />
      );
    }

    if (isLoading && !weatherPayload.weather) {
      return (
        <div className="card-surface flex flex-col items-center justify-center gap-3 px-6 py-24 text-sm text-ink-muted">
          <Loader2 className="h-7 w-7 animate-spin text-[#2f855a]" />
          <span>Loading live weather for {activeLocation.name}…</span>
        </div>
      );
    }

    if (activeTab === 'market') {
      return (
        <MarketPrices
          fields={fields}
          activeLocation={activeLocation}
          unreadAlertsCount={unreadCount}
          onOpenAlerts={() => handleNavigate('alerts')}
        />
      );
    }

    if (activeTab === 'crops') {
      return (
        <CropIntelligence
          crops={evaluatedCrops}
          fields={fields}
          selectedCropId={selectedCropId}
          onSelectCrop={setSelectedCropId}
        />
      );
    }

    if (activeTab === 'weather') {
      return (
        <WeatherForecast
          data={mergedData}
          onOpenVillageSearch={() => handleOpenVillageSearch('')}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />
      );
    }

    if (activeTab === 'fields') {
      return (
        <MyFields
          crops={evaluatedCrops}
          activeLocation={activeLocation}
          onDataChanged={isLiveBackend ? loadLiveSummary : undefined}
          onInspectCropRisk={(cropId) => {
            setSelectedCropId(cropId);
            handleNavigate('crops');
          }}
        />
      );
    }

    return (
      <Dashboard
        data={mergedData}
        user={user}
        farmers={farmers}
        fields={fields}
        alerts={effectiveAlerts}
        isLiveBackend={isLiveBackend}
        liveStatsLoading={liveStatsLoading}
        liveStatsError={liveStatsError}
        summaryHasMore={liveSummaryHasMore}
        onRetryLiveStats={loadLiveSummary}
        selectedCropId={selectedCropId}
        onSelectCrop={setSelectedCropId}
        onRefresh={() => {
          handleRefresh();
          if (isLiveBackend) loadLiveSummary();
        }}
        isRefreshing={isRefreshing || liveStatsLoading}
        onNavigate={handleNavigate}
        onOpenVoice={() => setVoiceOpen(true)}
        onOpenVillageSearch={() => handleOpenVillageSearch('')}
      />
    );
  };

  return (
    <div className="flex min-h-screen bg-[var(--ff-canvas)] text-ink">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleNavigate}
        unreadCount={unreadCount}
        isAdmin={isAdmin}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeLocation={activeLocation}
          onOpenVillageSearch={() => handleOpenVillageSearch('')}
          unreadCount={unreadCount}
          onNavigate={handleNavigate}
          user={user}
          onLogout={handleLogout}
          isAdmin={isAdmin}
        />

        <OfflineBanner
          isOffline={isOffline}
          isCached={weatherPayload.dataSource === 'cached'}
          fetchedAt={weatherPayload.fetchedAt}
          onRetry={handleRefresh}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
          {renderContent()}
        </main>

        <footer className="border-t border-subtle bg-[var(--ff-surface)]/80 px-4 py-4 pb-20 text-xs text-ink-muted sm:px-6 lg:px-8 lg:pb-4">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <strong>FieldFrost</strong> — Protecting Every Field, Connecting Every Family.
            </p>
            <p>Kisan Helpline: 1800-180-1551 (Toll-Free)</p>
          </div>
        </footer>
      </div>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleNavigate}
        unreadCount={unreadCount}
      />

      <VoiceAssistant
        open={voiceOpen}
        onOpen={() => setVoiceOpen(true)}
        onClose={() => setVoiceOpen(false)}
        weatherData={mergedData}
        crops={evaluatedCrops}
        selectedCropId={selectedCropId}
        onSelectCrop={setSelectedCropId}
        onNavigate={handleNavigate}
        onOpenVillageSearch={handleOpenVillageSearch}
        onDraftFieldReport={handleDraftFieldReport}
      />

      <LocationSearchModal
        open={villageModalOpen}
        onClose={() => setVillageModalOpen(false)}
        activeLocation={activeLocation}
        initialQuery={villageInitialQuery}
        onConfirmLocation={handleConfirmLocation}
      />

      <OnboardingModal
        open={showOnboarding}
        onComplete={() => setShowOnboarding(false)}
        onOpenVillageSearch={() => handleOpenVillageSearch('')}
        activeLocation={activeLocation}
        selectedCropId={selectedCropId}
        onSelectCrop={setSelectedCropId}
      />
    </div>
  );
}

export default function App() {
  const [authView, setAuthView] = useState('login');
  const [verifyEmail, setVerifyEmail] = useState('');

  const handleSwitchAuthView = useCallback((view, options = {}) => {
    if (view === 'register' && options?.verifyEmail) {
      setVerifyEmail(String(options.verifyEmail).trim().toLowerCase());
    } else {
      setVerifyEmail('');
    }
    setAuthView(view);
  }, []);

  const renderAuth = () => {
    if (authView === 'register') {
      return (
        <Register
          onSwitchView={handleSwitchAuthView}
          initialVerifyEmail={verifyEmail}
        />
      );
    }
    if (authView === 'forgot') {
      return <ForgotPassword onSwitchView={handleSwitchAuthView} />;
    }
    return <Login onSwitchView={handleSwitchAuthView} />;
  };

  return (
    <ProtectedRoute fallback={renderAuth()}>
      <FieldFrostShell />
    </ProtectedRoute>
  );
}
