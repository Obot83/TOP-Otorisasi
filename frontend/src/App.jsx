import React, { useState, useEffect } from 'react';
import { apiRequest, formatIDR, formatLimit, formatRemaining } from './api/client';
import { AuthScreens } from './components/AuthScreens';
import { MonitoringView } from './components/MonitoringView';
import { AdminView } from './components/AdminView';
import { RequestDetailView } from './components/RequestDetailView';
import { ProfileView } from './components/ProfileView';
import {
  ShieldCheck, HomeIcon, ListChecks, BarChart, HistoryIcon, SettingsIcon,
  AlertTriangle, RefreshCw, Clock
} from './components/Icons';

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem('top_auth_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState('home');
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [queueItems, setQueueItems] = useState([]);
  const [historyItems, setHistoryItems] = useState([]);
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [syncMessage, setSyncMessage] = useState('');
  const [isOffline, setIsOffline] = useState(false);

  const themeClasses = darkMode
    ? 'bg-slate-950 text-slate-100 border-slate-800'
    : 'bg-slate-50 text-slate-900 border-slate-200';
  const cardSurface = darkMode
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/90 text-slate-900 shadow-xs';
  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';

  const handleAuthenticated = (authData) => {
    localStorage.setItem('top_auth_session', JSON.stringify(authData));
    setSession(authData);
    setActiveTab('home');
    setSelectedRequestId(null);
  };

  const handleLogout = async (unbindDevice = false) => {
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ unbind_device: unbindDevice }),
      });
    } catch {}
    localStorage.removeItem('top_auth_token');
    localStorage.removeItem('top_auth_session');
    if (unbindDevice) {
      localStorage.removeItem('top_auth_company_id');
      localStorage.removeItem('top_auth_tenant_info');
    }
    setSession(null);
  };

  const loadDashboardAndQueues = async () => {
    if (!session) return;
    try {
      const [dashRes, qRes, hRes] = await Promise.all([
        apiRequest('/dashboard/summary'),
        apiRequest(`/authorization/requests?status=QUEUE&source=${sourceFilter}`),
        apiRequest(`/authorization/requests?status=HISTORY&source=${sourceFilter}`),
      ]);
      setDashboard(dashRes.data);
      setQueueItems(qRes.data.requests || []);
      setHistoryItems(hRes.data.requests || []);
      setIsOffline(false);
    } catch (err) {
      if (err.status === 401 || err.code === 'ACCOUNT_LOCKED_BRUTE_FORCE') {
        handleLogout(false);
      } else if (err.code === 'GATEWAY_TIMEOUT') {
        setIsOffline(true);
      }
    }
  };

  useEffect(() => {
    if (session) {
      loadDashboardAndQueues();
    }
  }, [session, sourceFilter]);

  const handleSwitchTenant = async (companyId) => {
    try {
      const res = await apiRequest('/auth/switch-tenant', {
        method: 'POST',
        body: JSON.stringify({ company_id: companyId }),
      });
      localStorage.setItem('top_auth_token', res.data.access_token);
      handleAuthenticated(res.data);
    } catch (e) {
      setSyncMessage(e.message);
    }
  };

  const user = session?.user;
  const activeTenant = session?.active_tenant;
  const isAdmin = user?.role === 'ADMIN';

  return (
    <div
      className={`${darkMode ? 'dark' : ''} min-h-screen w-full flex flex-col items-center justify-center p-0 sm:p-4 lg:p-6 transition-colors duration-300 ${
        darkMode
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950'
          : 'bg-gradient-to-br from-slate-200 via-blue-50 to-slate-200'
      }`}
    >
      {/* IPHONE DEVICE FRAME (393 x 852 Dynamic Island, full-bleed on mobile) */}
      <div
        className={`relative w-full sm:w-[402px] h-screen sm:h-[852px] sm:max-h-[93vh] sm:rounded-[52px] sm:border-[12px] shadow-[0_28px_70px_-15px_rgba(11,31,58,0.45)] overflow-hidden flex flex-col transition-colors duration-300 ring-1 ring-black/10 ${
          darkMode ? 'sm:border-slate-900 bg-slate-950' : 'sm:border-[#1c1c1e] bg-slate-50'
        }`}
      >
        {/* iPhone Status Bar & Dynamic Island */}
        <div
          className={`hidden sm:flex items-center justify-between px-7 pt-3 pb-2 text-[11px] font-semibold select-none z-20 shrink-0 ${
            !session
              ? 'bg-[#07152B] text-white'
              : darkMode
              ? 'bg-slate-950 text-slate-200'
              : 'bg-white text-slate-800'
          }`}
        >
          <span className="w-12 tracking-tight font-bold">
            {new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
          </span>
          <div className="w-[104px] h-[26px] bg-black rounded-full mx-auto flex items-center justify-end pr-2.5 shadow-inner">
            <div className="w-2.5 h-2.5 rounded-full bg-[#1a1a2e] ring-1 ring-slate-700/60" />
          </div>
          <div className="w-14 flex items-center justify-end gap-1.5">
            <span className="text-[9px] font-bold tracking-tight">{isOffline ? 'SOS' : '5G'}</span>
            <div className="w-5 h-2.5 border border-current rounded-[3px] p-[1px] flex items-center">
              <div className="w-full h-full bg-current rounded-[1px]" />
            </div>
          </div>
        </div>

        <div className={`flex-1 flex flex-col overflow-hidden ${themeClasses}`}>
          {!session ? (
            <AuthScreens onAuthenticated={handleAuthenticated} darkMode={darkMode} setDarkMode={setDarkMode} />
          ) : (
            <>
              {/* Topbar Header */}
              <header
                className={`px-4 pt-3 pb-2.5 shrink-0 border-b backdrop-blur-md flex items-center justify-between gap-2 ${
                  darkMode ? 'bg-slate-950/90 border-slate-800/60' : 'bg-white/90 border-slate-200/70'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-[15px] font-extrabold tracking-tight truncate">
                      {activeTab === 'admin' ? 'Konsol Admin' : `Halo, ${user?.name?.split(' ')[0]}`}
                    </h1>
                    <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold tracking-wide bg-blue-600/10 text-blue-700 dark:bg-sky-400/15 dark:text-sky-300 shrink-0">
                      {user?.role} L{user?.level}
                    </span>
                  </div>

                  {user?.accessible_tenants?.length > 1 ? (
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <select
                        value={activeTenant?.company_id || ''}
                        onChange={(e) => handleSwitchTenant(e.target.value)}
                        className={`text-[11px] font-medium bg-transparent outline-none cursor-pointer truncate ${mutedText}`}
                      >
                        {user.accessible_tenants.map((t) => (
                          <option key={t.company_id} value={t.company_id} className="text-slate-900">
                            {t.short_name} • {t.company_id}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isOffline ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                      <span className={`text-[11px] font-medium truncate ${mutedText}`}>{activeTenant?.short_name}</span>
                    </div>
                  )}
                </div>
              </header>

              {/* Scrollable Viewport */}
              <main className="flex-1 overflow-y-auto no-scrollbar p-4">
                {isOffline && (
                  <div className="mb-3 p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-200 text-xs">
                    Mode Luring: Server tidak terjangkau. Menampilkan cache terakhir.
                  </div>
                )}

                {syncMessage && (
                  <div className="mb-3 p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-700 dark:text-blue-200 text-xs flex justify-between items-center">
                    <span>{syncMessage}</span>
                    <button onClick={() => setSyncMessage('')} className="text-[10px] font-bold underline ml-2">
                      Tutup
                    </button>
                  </div>
                )}

                {selectedRequestId ? (
                  <RequestDetailView
                    requestId={selectedRequestId}
                    user={user}
                    darkMode={darkMode}
                    onBack={() => setSelectedRequestId(null)}
                    onActionComplete={loadDashboardAndQueues}
                  />
                ) : activeTab === 'home' ? (
                  <div className="space-y-3.5 pb-6">
                    {dashboard?.eod_banner?.visible && (
                      <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5">
                        <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-bold text-rose-700 dark:text-rose-300">
                            ALERT_RED EOD ({dashboard.eod_banner.cutoff_time})
                          </div>
                          <p className="text-[11px] text-rose-600/90 dark:text-rose-200/80">
                            {dashboard.eod_banner.red_alert_count} cabang melewati cut-off kas &amp; masih memiliki transaksi PENDING.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Plafon Card */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-[#07152B] via-[#0D274D] to-[#155EC9] text-white shadow-lg shadow-blue-950/20">
                      <div className="text-[10px] text-sky-200 font-bold uppercase tracking-wider">Plafon Wewenang Anda</div>
                      <div className="text-lg font-extrabold mt-0.5">{formatLimit(dashboard?.authority?.limit_per_tx ?? user?.limit_per_tx)}</div>
                      <div className="text-[11px] text-blue-200/90 mt-0.5">
                        Limit Harian: {formatLimit(dashboard?.authority?.limit_daily ?? user?.limit_daily)}
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-4 gap-2 text-center">
                      {[
                        { label: 'Pending', val: dashboard?.stats?.pending ?? 0, cls: 'text-amber-600 dark:text-amber-300' },
                        { label: 'Approved', val: dashboard?.stats?.approved ?? 0, cls: 'text-emerald-600 dark:text-emerald-300' },
                        { label: 'Rejected', val: dashboard?.stats?.rejected ?? 0, cls: 'text-rose-600 dark:text-rose-300' },
                        { label: 'Expired', val: dashboard?.stats?.expired ?? 0, cls: mutedText },
                      ].map((s) => (
                        <div key={s.label} className={`p-2.5 rounded-2xl border ${cardSurface}`}>
                          <div className={`text-lg font-extrabold ${s.cls}`}>{s.val}</div>
                          <div className={`text-[10px] ${mutedText}`}>{s.label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Top 3 Queue */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>Antrean Prioritas</h3>
                        <button onClick={() => setActiveTab('queue')} className="text-xs font-semibold text-blue-600 dark:text-sky-400">
                          Lihat Semua &rarr;
                        </button>
                      </div>
                      <div className="space-y-2.5">
                        {(dashboard?.top_queue || []).map((t) => (
                          <button
                            key={t.id}
                            onClick={() => setSelectedRequestId(t.id)}
                            className={`w-full text-left p-3.5 rounded-2xl border space-y-1.5 transition hover:border-blue-400/60 ${cardSurface}`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-700 dark:text-sky-300">
                                {t.source_system} • {t.id}
                              </span>
                              <span className={`text-[10px] font-bold ${t.is_overdue ? 'text-rose-500' : 'text-amber-600 dark:text-amber-300'}`}>
                                {t.status}
                              </span>
                            </div>
                            <div className="text-xs font-bold">{t.title}</div>
                            <div className={`flex items-center justify-between text-[11px] ${mutedText}`}>
                              <span>{t.customer_name}</span>
                              <span className="font-extrabold text-slate-900 dark:text-white">{formatIDR(t.amount)}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : activeTab === 'queue' ? (
                  <div className="space-y-3 pb-6">
                    <div className="flex items-center justify-between">
                      <h2 className="font-extrabold text-sm">Antrean Otorisasi ({queueItems.length})</h2>
                      <button onClick={loadDashboardAndQueues} className={`p-1.5 rounded-xl border ${cardSurface}`}>
                        <RefreshCw className={`w-4 h-4 ${mutedText}`} />
                      </button>
                    </div>
                    <div className={`flex gap-1 p-1 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200/80'}`}>
                      {['ALL', 'CBS', 'TOP_OPERATOR'].map((src) => (
                        <button
                          key={src}
                          onClick={() => setSourceFilter(src)}
                          className={`flex-1 py-1.5 rounded-xl text-[11px] font-semibold transition ${
                            sourceFilter === src ? 'bg-[#0B1F3A] text-white' : mutedText
                          }`}
                        >
                          {src === 'ALL' ? 'Semua' : src}
                        </button>
                      ))}
                    </div>
                    <div className="space-y-2.5">
                      {queueItems.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setSelectedRequestId(t.id)}
                          className={`w-full text-left p-3.5 rounded-2xl border space-y-1.5 transition hover:border-blue-400/60 ${cardSurface}`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-700 dark:text-sky-300">
                              {t.source_system} • {t.id}
                            </span>
                            <span className={`text-[10px] font-bold ${
                              t.status === 'EXPIRED' ? mutedText : t.is_overdue ? 'text-rose-500' : 'text-amber-600 dark:text-amber-300'
                            }`}>
                              {t.status} {t.remaining_seconds > 0 ? `(${formatRemaining(t.remaining_seconds)})` : ''}
                            </span>
                          </div>
                          <div className="text-xs font-bold">{t.title}</div>
                          <div className={`flex items-center justify-between text-[11px] ${mutedText}`}>
                            <span className="truncate mr-2">{t.customer_name} • {t.branch?.name}</span>
                            <span className="font-extrabold text-slate-900 dark:text-white shrink-0">{formatIDR(t.amount)}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : activeTab === 'monitoring' ? (
                  <MonitoringView user={user} darkMode={darkMode} />
                ) : activeTab === 'history' ? (
                  <div className="space-y-3 pb-6">
                    <h2 className="font-extrabold text-sm">Riwayat Keputusan ({historyItems.length})</h2>
                    <div className="space-y-2.5">
                      {historyItems.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setSelectedRequestId(t.id)}
                          className={`w-full text-left p-3.5 rounded-2xl border space-y-1.5 ${cardSurface}`}
                        >
                          <div className="flex items-center justify-between">
                            <span className={`text-[10px] font-mono ${mutedText}`}>{t.id} • {t.source_system}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                              t.status === 'APPROVED'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : t.status === 'REJECTED'
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                                : 'bg-slate-500/15 text-slate-500'
                            }`}>
                              {t.status}
                            </span>
                          </div>
                          <div className="text-xs font-bold">{t.title}</div>
                          <div className={`flex items-center justify-between text-[11px] ${mutedText}`}>
                            <span>{t.customer_name}</span>
                            <span className="font-extrabold text-slate-900 dark:text-white">{formatIDR(t.amount)}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : activeTab === 'admin' && isAdmin ? (
                  <AdminView
                    tenant={activeTenant}
                    darkMode={darkMode}
                    onTenantUpdated={(next) => setSession({ ...session, active_tenant: next })}
                  />
                ) : (
                  <ProfileView
                    user={user}
                    activeTenant={activeTenant}
                    darkMode={darkMode}
                    setDarkMode={setDarkMode}
                    onUpdateUser={(nextUser) => {
                      const nextSession = { ...session, user: nextUser };
                      localStorage.setItem('top_auth_session', JSON.stringify(nextSession));
                      setSession(nextSession);
                    }}
                    onLogout={handleLogout}
                  />
                )}
              </main>

              {/* Bottom Navigation */}
              <nav
                className={`shrink-0 border-t px-2 py-2 flex justify-around backdrop-blur-md ${
                  darkMode ? 'bg-slate-950/95 border-slate-800' : 'bg-white/95 border-slate-200/80'
                }`}
              >
                {[
                  { id: 'home', label: 'Beranda', Icon: HomeIcon },
                  { id: 'queue', label: 'Antrean', Icon: ListChecks },
                  { id: 'monitoring', label: 'Monitor', Icon: BarChart },
                  { id: 'history', label: 'Riwayat', Icon: HistoryIcon },
                  ...(isAdmin ? [{ id: 'admin', label: 'Admin', Icon: ShieldCheck }] : []),
                  { id: 'profile', label: 'Profil', Icon: SettingsIcon },
                ].map((tab) => {
                  const active = activeTab === tab.id && !selectedRequestId;
                  const IconComp = tab.Icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setSelectedRequestId(null);
                        setActiveTab(tab.id);
                      }}
                      className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-semibold transition ${
                        active ? 'text-[#155EC9] dark:text-sky-400' : mutedText
                      }`}
                    >
                      <IconComp className="w-5 h-5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </>
          )}
        </div>

        {/* iPhone Home Indicator Bar */}
        <div
          className={`hidden sm:flex items-center justify-center py-2 shrink-0 ${
            !session
              ? darkMode
                ? 'bg-slate-950'
                : 'bg-slate-50'
              : darkMode
              ? 'bg-slate-950'
              : 'bg-white'
          }`}
        >
          <div className={`w-32 h-1 rounded-full ${darkMode ? 'bg-slate-700' : 'bg-slate-900/25'}`} />
        </div>
      </div>
    </div>
  );
}
