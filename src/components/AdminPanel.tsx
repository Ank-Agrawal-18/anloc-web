import { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Building2,
  CreditCard,
  Database,
  Download,
  Home,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Settings,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  AdCategory,
  AdminSection,
  IntegrationStatusResponse,
  OrenzoDatabase,
  SponsoredAd,
  UserSession,
} from '../types/orenzo';
import {
  adCategoryLabel,
  createId,
  exportToCsv,
  formatDate,
  formatINR,
  propertyTypeLabel,
} from '../data/store';
import { BrandLogo } from './BrandLogo';
import { SemanticStatus } from './StatusText';

interface AdminPanelProps {
  session: UserSession;
  section: AdminSection;
  db: OrenzoDatabase;
  integrationStatus: IntegrationStatusResponse | null;
  onChangeSection: (section: AdminSection) => void;
  onUpdateDb: (updater: (prev: OrenzoDatabase) => OrenzoDatabase) => void;
  onLogout: () => void;
  onNotify: (tone: 'success' | 'error' | 'info', text: string) => void;
}

const ADMIN_NAV: { id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'landlords', label: 'Landlords', icon: Building2 },
  { id: 'tenants', label: 'Tenants', icon: Home },
  { id: 'properties', label: 'Properties', icon: Building2 },
  { id: 'transactions', label: 'Transactions', icon: CreditCard },
  { id: 'issues', label: 'Payment Issues', icon: AlertTriangle },
  { id: 'ads', label: 'Advertisements', icon: Megaphone },
  { id: 'tickets', label: 'Support Tickets', icon: MessageSquare },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminPanel({
  session,
  section,
  db,
  integrationStatus,
  onChangeSection,
  onUpdateDb,
  onLogout,
  onNotify,
}: AdminPanelProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sqlPreview, setSqlPreview] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const [adForm, setAdForm] = useState({
    sponsorName: '',
    category: 'broadband' as AdCategory,
    headline: '',
    description: '',
    ctaLabel: 'Learn More',
    destinationUrl: 'https://example.com',
    targetRole: 'all' as 'all' | 'landlord' | 'tenant',
    isActive: true,
  });

  const handleAddAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adForm.sponsorName.trim() || !adForm.headline.trim() || !adForm.description.trim()) {
      onNotify('error', 'Sponsor name, headline, and description are required.');
      return;
    }
    const ad: SponsoredAd = {
      id: createId('ad'),
      sponsorName: adForm.sponsorName.trim(),
      category: adForm.category,
      headline: adForm.headline.trim(),
      description: adForm.description.trim(),
      ctaLabel: adForm.ctaLabel.trim() || 'Learn More',
      destinationUrl: adForm.destinationUrl.trim() || 'https://example.com',
      targetRole: adForm.targetRole,
      isActive: adForm.isActive,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onUpdateDb((prev) => ({ ...prev, sponsoredAds: [ad, ...prev.sponsoredAds] }));
    setAdForm({
      sponsorName: '',
      category: 'broadband',
      headline: '',
      description: '',
      ctaLabel: 'Learn More',
      destinationUrl: 'https://example.com',
      targetRole: 'all',
      isActive: true,
    });
    onNotify('success', `Sponsored placement created for ${ad.sponsorName}.`);
  };

  const handleLoadSql = async () => {
    try {
      const res = await fetch('/api/schema/supabase');
      const data = await res.json();
      if (data.sql) {
        setSqlPreview(data.sql);
      } else {
        onNotify('error', 'SQL schema file could not be loaded.');
      }
    } catch {
      onNotify('error', 'Unable to fetch Supabase SQL schema.');
    }
  };

  const handleDownloadSql = () => {
    if (!sqlPreview) return;
    const blob = new Blob([sqlPreview], { type: 'text/sql;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'orenzo-supabase-schema.sql';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const verifiedVolume = db.payments
    .filter((p) => p.status === 'verified_paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const label = ADMIN_NAV.find((i) => i.id === section)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex">
      <aside className="hidden lg:flex flex-col w-64 bg-[#101D3A] text-slate-300 shrink-0 sticky top-0 h-screen">
        <div className="px-5 h-16 flex items-center border-b border-white/10">
          <BrandLogo tone="dark" size="sm" onClick={() => onChangeSection('dashboard')} />
        </div>
        <div className="px-5 py-3 border-b border-white/10 text-xs">
          <p className="font-semibold text-white">ORENZO Admin Console</p>
          <p className="text-slate-400 truncate">{session.fullName}</p>
        </div>
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeSection(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  section === item.id ? 'bg-[#087E8B] text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span>Exit Admin</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#101D3A]/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 max-w-[82vw] bg-[#101D3A] text-slate-300 flex flex-col h-full">
            <div className="px-5 h-16 flex items-center justify-between border-b border-white/10">
              <BrandLogo tone="dark" size="sm" />
              <button type="button" onClick={() => setSidebarOpen(false)} className="text-white p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChangeSection(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      section === item.id ? 'bg-[#087E8B] text-white' : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#101D3A] rounded-lg hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs text-slate-500">Admin Panel / {label}</p>
              <h1 className="text-base sm:text-lg font-bold text-[#101D3A]">{label}</h1>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="text-xs font-medium text-slate-600 hover:text-[#101D3A] whitespace-nowrap"
          >
            Sign Out
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6 animate-fade-in">
          {section === 'dashboard' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Properties', value: db.properties.length },
                  { label: 'Total Tenants', value: db.tenants.length },
                  { label: 'Verified Transactions', value: formatINR(verifiedVolume) },
                  { label: 'Active Sponsored Ads', value: db.sponsoredAds.filter((a) => a.isActive).length },
                  { label: 'Open Support Tickets', value: db.supportTickets.filter((t) => t.status !== 'resolved').length },
                  { label: 'Total Rooms / Units', value: db.rooms.length },
                  { label: 'Overdue Rent Schedules', value: db.rentSchedules.filter((s) => s.status === 'overdue').length },
                  { label: 'Maintenance Open', value: db.maintenanceRequests.filter((m) => m.status !== 'resolved').length },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-1">
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="text-xl font-bold font-mono tabular-nums text-[#101D3A]">{stat.value}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white rounded-xl border border-slate-200/80 p-6 text-sm text-slate-600 leading-relaxed">
                This admin console operates in local preview mode. In production, enforce Supabase
                RLS <code className="font-mono text-xs text-[#101D3A]">is_admin()</code> checks and server-side RBAC so unauthorised users can never access admin routes.
              </div>
            </>
          )}

          {(section === 'users' || section === 'landlords' || section === 'tenants') && (
            <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F5F8FC] text-xs font-semibold text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Mobile</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Role / Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {section !== 'tenants' && (
                      <tr>
                        <td className="px-4 py-3 font-medium text-[#101D3A]">Preview Landlord Account</td>
                        <td className="px-4 py-3 font-mono text-xs">+91 9800000000</td>
                        <td className="px-4 py-3 text-xs text-slate-600">landlord@example.com</td>
                        <td className="px-4 py-3 text-xs font-medium text-[#087E8B]">Landlord</td>
                      </tr>
                    )}
                    {section !== 'landlords' &&
                      db.tenants.map((t) => (
                        <tr key={t.id}>
                          <td className="px-4 py-3 font-medium text-[#101D3A]">{t.fullName}</td>
                          <td className="px-4 py-3 font-mono text-xs">+91 {t.mobile}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{t.email || '—'}</td>
                          <td className="px-4 py-3"><SemanticStatus status={t.status} /></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'properties' && (
            <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F5F8FC] text-xs font-semibold text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Property</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">City</th>
                      <th className="px-4 py-3 text-right">Floors</th>
                      <th className="px-4 py-3 text-right">Rooms</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {db.properties.length === 0 ? (
                      <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No properties in local store.</td></tr>
                    ) : (
                      db.properties.map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-3 font-medium text-[#101D3A]">{p.name}</td>
                          <td className="px-4 py-3 text-xs">{propertyTypeLabel(p.type)}</td>
                          <td className="px-4 py-3 text-xs">{p.city}, {p.state}</td>
                          <td className="px-4 py-3 text-right font-mono">{p.floors}</td>
                          <td className="px-4 py-3 text-right font-mono">
                            {db.rooms.filter((r) => r.propertyId === p.id).length}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'transactions' && (
            <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F5F8FC] text-xs font-semibold text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Order ID</th>
                      <th className="px-4 py-3">Reference</th>
                      <th className="px-4 py-3">Method</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {db.payments.length === 0 ? (
                      <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No payment records logged.</td></tr>
                    ) : (
                      db.payments.map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-3 font-mono text-xs">{p.orderId}</td>
                          <td className="px-4 py-3 font-mono text-xs">{p.referenceId}</td>
                          <td className="px-4 py-3 text-xs">{p.method}</td>
                          <td className="px-4 py-3 text-right font-mono font-semibold">{formatINR(p.amount)}</td>
                          <td className="px-4 py-3"><SemanticStatus status={p.status} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'issues' && (
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-3">
              <h2 className="text-base font-semibold text-[#101D3A]">Payment Issues & Failed Webhooks</h2>
              {db.payments.filter((p) => p.status !== 'verified_paid').length === 0 ? (
                <p className="text-sm text-slate-500">
                  No failed or stuck payment orders recorded. Live Cashfree webhook signature failures and duplicate events appear here once connected.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 text-sm">
                  {db.payments
                    .filter((p) => p.status !== 'verified_paid')
                    .map((p) => (
                      <li key={p.id} className="py-3 flex justify-between">
                        <span className="font-mono text-xs">{p.orderId}</span>
                        <SemanticStatus status={p.status} />
                      </li>
                    ))}
                </ul>
              )}
            </div>
          )}

          {section === 'ads' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleAddAd}
                className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-6 space-y-4 h-fit"
              >
                <div>
                  <h2 className="text-base font-semibold text-[#101D3A]">Create Sponsored Placement</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Ads are always labelled “Sponsored” and never placed near payment confirmation buttons.
                  </p>
                </div>
                <input
                  required
                  placeholder="Sponsor / Brand Name"
                  value={adForm.sponsorName}
                  onChange={(e) => setAdForm({ ...adForm, sponsorName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={adForm.category}
                    onChange={(e) => setAdForm({ ...adForm, category: e.target.value as AdCategory })}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="furniture">Furniture</option>
                    <option value="broadband">Broadband & Internet</option>
                    <option value="cleaning">Cleaning & Maintenance</option>
                    <option value="moving">Moving & Shifting</option>
                    <option value="home_services">Home Services</option>
                  </select>
                  <select
                    value={adForm.targetRole}
                    onChange={(e) =>
                      setAdForm({ ...adForm, targetRole: e.target.value as 'all' | 'landlord' | 'tenant' })
                    }
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="all">Both Roles</option>
                    <option value="landlord">Landlords Only</option>
                    <option value="tenant">Tenants Only</option>
                  </select>
                </div>
                <input
                  required
                  placeholder="Headline"
                  value={adForm.headline}
                  onChange={(e) => setAdForm({ ...adForm, headline: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Short, clear description..."
                  value={adForm.description}
                  onChange={(e) => setAdForm({ ...adForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="Button label"
                    value={adForm.ctaLabel}
                    onChange={(e) => setAdForm({ ...adForm, ctaLabel: e.target.value })}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <input
                    type="url"
                    placeholder="https://..."
                    value={adForm.destinationUrl}
                    onChange={(e) => setAdForm({ ...adForm, destinationUrl: e.target.value })}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
                >
                  Save Sponsored Card
                </button>
              </form>

              <div className="lg:col-span-7 space-y-4">
                {db.sponsoredAds.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200/80 p-8 text-center text-sm text-slate-500">
                    No advertisements configured. Because ORENZO never shows fake ads or fake advertisers, sponsored slots remain completely hidden until you add an approved partner here.
                  </div>
                ) : (
                  db.sponsoredAds.map((ad) => (
                    <div key={ad.id} className="bg-white rounded-xl border border-slate-200/80 p-5 flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-slate-500">
                          Sponsored · {adCategoryLabel(ad.category)} · {ad.sponsorName} · Target: {ad.targetRole}
                        </p>
                        <h3 className="text-sm font-semibold text-[#101D3A]">{ad.headline}</h3>
                        <p className="text-xs text-slate-600">{ad.description}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDb((prev) => ({
                              ...prev,
                              sponsoredAds: prev.sponsoredAds.map((item) =>
                                item.id === ad.id ? { ...item, isActive: !item.isActive } : item
                              ),
                            }))
                          }
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                            ad.isActive
                              ? 'text-[#15803D] border-[#15803D]/30 bg-green-50'
                              : 'text-slate-600 border-slate-300'
                          }`}
                        >
                          {ad.isActive ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          aria-label="Delete ad"
                          onClick={() =>
                            onUpdateDb((prev) => ({
                              ...prev,
                              sponsoredAds: prev.sponsoredAds.filter((item) => item.id !== ad.id),
                            }))
                          }
                          className="p-2 text-slate-400 hover:text-[#B91C1C]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {section === 'tickets' && (
            <div className="space-y-4">
              {db.supportTickets.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200/80 p-8 text-center text-sm text-slate-500">
                  No support tickets submitted yet. Inquiries sent via Contact Us or user dashboards appear here.
                </div>
              ) : (
                db.supportTickets.map((t) => (
                  <div key={t.id} className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs text-slate-500 font-mono">
                        {t.ticketRef} · {t.userName} ({t.email}) · {formatDate(t.createdAt)}
                      </div>
                      <SemanticStatus status={t.status} />
                    </div>
                    <h3 className="text-sm font-semibold text-[#101D3A]">{t.subject}</h3>
                    <p className="text-sm text-slate-600">{t.message}</p>
                    {t.adminReply && (
                      <div className="bg-[#F5F8FC] rounded-lg p-3 text-xs text-[#18243A]">
                        <span className="font-semibold">Admin Reply:</span> {t.adminReply}
                      </div>
                    )}
                    <div className="flex gap-2 pt-1">
                      <input
                        placeholder="Write reply..."
                        value={replyDrafts[t.id] || ''}
                        onChange={(e) => setReplyDrafts({ ...replyDrafts, [t.id]: e.target.value })}
                        className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const reply = (replyDrafts[t.id] || '').trim();
                          if (!reply) return;
                          onUpdateDb((prev) => ({
                            ...prev,
                            supportTickets: prev.supportTickets.map((item) =>
                              item.id === t.id ? { ...item, adminReply: reply, status: 'resolved' } : item
                            ),
                          }));
                          setReplyDrafts({ ...replyDrafts, [t.id]: '' });
                          onNotify('success', `Replied and resolved ${t.ticketRef}.`);
                        }}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#087E8B] rounded-lg"
                      >
                        Reply & Resolve
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {section === 'reports' && (
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-[#101D3A]">Export Platform Records</h2>
                <p className="text-sm text-slate-600">Download verified transactions and support logs as CSV.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  exportToCsv(
                    'orenzo-admin-transactions.csv',
                    ['Order ID', 'Reference', 'Amount INR', 'Method', 'Status'],
                    db.payments.map((p) => [p.orderId, p.referenceId, p.amount, p.method, p.status])
                  );
                  onNotify('success', 'Exported admin transactions CSV.');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#101D3A] rounded-lg"
              >
                <Download className="h-4 w-4" />
                Download CSV
              </button>
            </div>
          )}

          {section === 'settings' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#101D3A]">External Integration Status</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {integrationStatus &&
                    Object.values(integrationStatus.integrations).map((item) => (
                      <div key={item.label} className="rounded-xl bg-[#F5F8FC] border border-slate-200 p-4 space-y-2">
                        <p className="text-sm font-semibold text-[#101D3A]">{item.label}</p>
                        <p className={`text-xs font-medium ${item.configured ? 'text-[#15803D]' : 'text-[#B45309]'}`}>
                          {item.configured ? 'Configured' : 'Requires Server Secrets'}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 break-words">
                          {item.envVars.join(', ')}
                        </p>
                      </div>
                    ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Database className="h-5 w-5 text-[#087E8B]" />
                    <h2 className="text-base font-semibold text-[#101D3A]">
                      Supabase PostgreSQL Schema & Row Level Security
                    </h2>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleLoadSql}
                      className="px-4 py-2 text-xs font-semibold text-[#101D3A] border border-slate-300 hover:bg-[#F5F8FC] rounded-lg"
                    >
                      Inspect schema.sql
                    </button>
                    {sqlPreview && (
                      <button
                        type="button"
                        onClick={handleDownloadSql}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#087E8B] rounded-lg"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download SQL
                      </button>
                    )}
                  </div>
                </div>
                {sqlPreview && (
                  <pre className="bg-[#101D3A] text-slate-200 p-4 rounded-xl text-xs font-mono overflow-x-auto max-h-96 leading-relaxed">
                    {sqlPreview}
                  </pre>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
