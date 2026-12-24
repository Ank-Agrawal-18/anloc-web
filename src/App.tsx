import { useCallback, useEffect, useState } from 'react';
import {
  AppView,
  IntegrationStatusResponse,
  OrenzoDatabase,
  PublicPage,
  SupportTicket,
  UserSession,
} from './types/orenzo';
import {
  SESSION_KEY,
  createSamplePreviewDatabase,
  loadDatabase,
  saveDatabase,
} from './data/store';
import { PublicLayout } from './components/PublicLayout';
import { PublicPages } from './components/PublicPages';
import { AuthScreen } from './components/AuthScreen';
import { LandlordDashboard } from './components/LandlordDashboard';
import { TenantDashboard } from './components/TenantDashboard';
import { AdminPanel } from './components/AdminPanel';
import { ToastBanner, ToastMessage } from './components/ToastBanner';

function loadSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserSession) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState<UserSession | null>(() => loadSession());
  const [db, setDb] = useState<OrenzoDatabase>(() => loadDatabase());
  const [view, setView] = useState<AppView>(() => {
    const existing = loadSession();
    if (!existing) return { kind: 'public', page: 'home' };
    if (existing.role === 'landlord') return { kind: 'landlord', section: 'overview' };
    if (existing.role === 'tenant') return { kind: 'tenant', section: 'home' };
    return { kind: 'admin', section: 'dashboard' };
  });
  const [integrationStatus, setIntegrationStatus] =
    useState<IntegrationStatusResponse | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((tone: ToastMessage['tone'], text: string) => {
    const id = Date.now();
    setToast({ id, tone, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === toast.id ? null : prev));
    }, 5200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    saveDatabase(db);
  }, [db]);

  useEffect(() => {
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage write errors
    }
  }, [session]);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.integrations) setIntegrationStatus(data as IntegrationStatusResponse);
      })
      .catch(() => {
        // Gracefully ignore when offline
      });
  }, []);

  const handleUpdateDb = useCallback(
    (updater: (prev: OrenzoDatabase) => OrenzoDatabase) => {
      setDb((prev) => updater(prev));
    },
    []
  );

  const handleCompleteAuth = useCallback((nextSession: UserSession) => {
    setSession(nextSession);
    if (nextSession.role === 'landlord') {
      setView({ kind: 'landlord', section: 'overview' });
    } else if (nextSession.role === 'tenant') {
      setView({ kind: 'tenant', section: 'home' });
    } else {
      setView({ kind: 'admin', section: 'dashboard' });
    }
  }, []);

  const handleLogout = useCallback(() => {
    setSession(null);
    setView({ kind: 'public', page: 'home' });
    notify('info', 'Signed out of ORENZO workspace.');
  }, [notify]);

  const handleLoadSamplePreview = useCallback(() => {
    const landlordOwnerId = session?.role === 'landlord' ? session.id : 'usr_landlord_local';
    const sample = createSamplePreviewDatabase(landlordOwnerId);
    setDb((prev) => ({
      ...sample,
      sponsoredAds: prev.sponsoredAds,
      supportTickets: prev.supportTickets,
    }));
    notify(
      'success',
      'Loaded clearly labelled sample preview properties, PG beds, tenants, and rent schedules.'
    );
  }, [session, notify]);

  const handleCreateTicket = useCallback((ticket: SupportTicket) => {
    setDb((prev) => ({
      ...prev,
      supportTickets: [ticket, ...prev.supportTickets],
    }));
  }, []);

  return (
    <>
      {view.kind === 'public' && (
        <PublicLayout
          activePage={view.page}
          onNavigate={(page: PublicPage) => setView({ kind: 'public', page })}
          onOpenAuth={(mode) => setView({ kind: 'auth', mode })}
        >
          <PublicPages
            page={view.page}
            onNavigate={(page: PublicPage) => setView({ kind: 'public', page })}
            onOpenAuth={(mode) => setView({ kind: 'auth', mode })}
            onCreateTicket={handleCreateTicket}
            onNotify={notify}
          />
        </PublicLayout>
      )}

      {view.kind === 'auth' && (
        <AuthScreen
          mode={view.mode}
          onBackToSite={() => setView({ kind: 'public', page: 'home' })}
          onSwitchMode={(mode) => setView({ kind: 'auth', mode })}
          onCompleteAuth={handleCompleteAuth}
          onNotify={notify}
        />
      )}

      {view.kind === 'landlord' && session && (
        <LandlordDashboard
          session={session}
          section={view.section}
          db={db}
          integrationStatus={integrationStatus}
          onChangeSection={(section) => setView({ kind: 'landlord', section })}
          onUpdateDb={handleUpdateDb}
          onUpdateSession={setSession}
          onLoadSamplePreview={handleLoadSamplePreview}
          onLogout={handleLogout}
          onNotify={notify}
        />
      )}

      {view.kind === 'tenant' && session && (
        <TenantDashboard
          session={session}
          section={view.section}
          db={db}
          onChangeSection={(section) => setView({ kind: 'tenant', section })}
          onUpdateDb={handleUpdateDb}
          onUpdateSession={setSession}
          onLoadSamplePreview={handleLoadSamplePreview}
          onLogout={handleLogout}
          onNotify={notify}
        />
      )}

      {view.kind === 'admin' && session && (
        <AdminPanel
          session={session}
          section={view.section}
          db={db}
          integrationStatus={integrationStatus}
          onChangeSection={(section) => setView({ kind: 'admin', section })}
          onUpdateDb={handleUpdateDb}
          onLogout={handleLogout}
          onNotify={notify}
        />
      )}

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
