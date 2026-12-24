import { useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  CreditCard,
  HelpCircle,
  Home,
  Info,
  LogOut,
  Receipt,
  User,
  Wrench,
} from 'lucide-react';
import {
  MaintenanceRequest,
  OrenzoDatabase,
  PaymentRecord,
  SupportTicket,
  TenantSection,
  UserSession,
} from '../types/orenzo';
import { createId, formatDate, formatINR } from '../data/store';
import { BrandLogo } from './BrandLogo';
import { SemanticStatus } from './StatusText';
import { ReceiptModal } from './ReceiptModal';
import { SponsoredSlot } from './SponsoredSlot';

interface TenantDashboardProps {
  session: UserSession;
  section: TenantSection;
  db: OrenzoDatabase;
  onChangeSection: (section: TenantSection) => void;
  onUpdateDb: (updater: (prev: OrenzoDatabase) => OrenzoDatabase) => void;
  onUpdateSession: (next: UserSession) => void;
  onLoadSamplePreview: () => void;
  onLogout: () => void;
  onNotify: (tone: 'success' | 'error' | 'info', text: string) => void;
}

const TENANT_NAV: { id: TenantSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'accommodation', label: 'My Accommodation', icon: Building2 },
  { id: 'payments', label: 'Rent & Payments', icon: CreditCard },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'support', label: 'Help & Support', icon: HelpCircle },
];

export function TenantDashboard({
  session,
  section,
  db,
  onChangeSection,
  onUpdateDb,
  onUpdateSession,
  onLoadSamplePreview,
  onLogout,
  onNotify,
}: TenantDashboardProps) {
  const [activeReceipt, setActiveReceipt] = useState<PaymentRecord | null>(null);
  const [paymentMessage, setPaymentMessage] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const [profileForm, setProfileForm] = useState({
    fullName: session.fullName,
    mobile: session.mobile,
    email: session.email,
    city: session.city,
    state: session.state,
  });

  const [repairForm, setRepairForm] = useState({
    title: '',
    category: 'Plumbing',
    priority: 'medium' as 'low' | 'medium' | 'high',
    description: '',
  });

  const [ticketForm, setTicketForm] = useState({ subject: '', message: '' });

  // Match tenant record by mobile or fallback to first available record in preview
  const linkedTenant = useMemo(
    () =>
      db.tenants.find((t) => t.id === session.linkedTenantId || t.mobile === session.mobile) ||
      db.tenants[0] ||
      null,
    [db.tenants, session.linkedTenantId, session.mobile]
  );

  const linkedProperty = linkedTenant
    ? db.properties.find((p) => p.id === linkedTenant.propertyId)
    : undefined;
  const linkedRoom = linkedTenant
    ? db.rooms.find((r) => r.id === linkedTenant.roomId)
    : undefined;

  const tenantSchedules = linkedTenant
    ? db.rentSchedules.filter((s) => s.tenantId === linkedTenant.id)
    : [];
  const currentSchedule = tenantSchedules.find((s) => s.status !== 'paid') || tenantSchedules[0];

  const tenantPayments = linkedTenant
    ? db.payments.filter((p) => p.tenantId === linkedTenant.id)
    : [];

  const tenantRepairs = linkedTenant
    ? db.maintenanceRequests.filter((m) => m.tenantId === linkedTenant.id)
    : [];

  const notifications = db.notifications.filter(
    (n) => n.role === 'tenant' || n.role === 'all' || n.userId === session.id
  );

  const handleInitiateRentPayment = async () => {
    if (!currentSchedule || !linkedTenant) return;
    setPaying(true);
    setPaymentMessage(null);
    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scheduleId: currentSchedule.id,
          amount: currentSchedule.amount,
          tenantName: linkedTenant.fullName,
          tenantMobile: linkedTenant.mobile,
          billingMonth: currentSchedule.billingMonth,
        }),
      });
      const data = await res.json();
      setPaymentMessage(
        data.message ||
          'Cashfree Payments gateway is not configured yet. Rent has NOT been marked as paid.'
      );
      if (!data.configured) {
        onNotify('info', 'Payment initiation checked: Cashfree credentials required before live payment.');
      }
    } catch {
      onNotify('error', 'Unable to reach payment initiation endpoint.');
    } finally {
      setPaying(false);
    }
  };

  const handleCreateRepair = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkedTenant) {
      onNotify('error', 'Link an accommodation record before logging a maintenance request.');
      return;
    }
    if (!repairForm.title.trim() || !repairForm.description.trim()) {
      onNotify('error', 'Enter a short title and description.');
      return;
    }
    const next: MaintenanceRequest = {
      id: createId('mnt'),
      landlordId: linkedTenant.landlordId,
      tenantId: linkedTenant.id,
      propertyId: linkedTenant.propertyId,
      roomId: linkedTenant.roomId,
      title: repairForm.title.trim(),
      category: repairForm.category,
      priority: repairForm.priority,
      description: repairForm.description.trim(),
      status: 'open',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onUpdateDb((prev) => ({
      ...prev,
      maintenanceRequests: [next, ...prev.maintenanceRequests],
      notifications: [
        {
          id: createId('ntf'),
          userId: linkedTenant.landlordId,
          role: 'landlord',
          title: `New maintenance request: ${next.title}`,
          body: `${linkedTenant.fullName} (Room ${linkedRoom?.roomNumber || '—'}) submitted a ${next.category} request.`,
          type: 'maintenance_update',
          isRead: false,
          createdAt: new Date().toISOString(),
        },
        ...prev.notifications,
      ],
    }));
    setRepairForm({ title: '', category: 'Plumbing', priority: 'medium', description: '' });
    onNotify('success', 'Maintenance request sent to your landlord.');
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ticketForm.subject.trim().length < 3 || ticketForm.message.trim().length < 10) {
      onNotify('error', 'Enter a subject and at least 10 characters.');
      return;
    }
    const ticket: SupportTicket = {
      id: createId('tkt'),
      ticketRef: `TKT-${Date.now().toString().slice(-6)}`,
      userName: session.fullName,
      email: session.email,
      role: 'tenant',
      subject: ticketForm.subject.trim(),
      message: ticketForm.message.trim(),
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    onUpdateDb((prev) => ({ ...prev, supportTickets: [ticket, ...prev.supportTickets] }));
    setTicketForm({ subject: '', message: '' });
    onNotify('success', `Support ticket ${ticket.ticketRef} submitted.`);
  };

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col lg:flex-row pb-16 lg:pb-0">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#101D3A] text-slate-300 shrink-0 sticky top-0 h-screen">
        <div className="px-5 h-16 flex items-center border-b border-white/10">
          <BrandLogo tone="dark" size="sm" onClick={() => onChangeSection('home')} />
        </div>
        <div className="px-5 py-3 border-b border-white/10 text-xs">
          <p className="font-semibold text-white truncate">{session.fullName}</p>
          <p className="text-slate-400">Tenant Workspace · Local Preview</p>
        </div>
        <nav className="flex-1 py-3 px-3 space-y-0.5" aria-label="Tenant navigation">
          {TENANT_NAV.map((item) => {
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
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 lg:h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="lg:hidden">
              <BrandLogo tone="light" size="sm" showText={false} />
            </div>
            <h1 className="text-base sm:text-lg font-bold text-[#101D3A] truncate">
              {TENANT_NAV.find((n) => n.id === section)?.label || 'Home'}
            </h1>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="lg:hidden text-xs font-medium text-slate-600 hover:text-[#101D3A]"
          >
            Logout
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl w-full mx-auto space-y-6 animate-fade-in">
          {!linkedTenant ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-4">
              <Building2 className="h-8 w-8 text-[#087E8B] mx-auto" />
              <h2 className="text-lg font-bold text-[#101D3A]">No accommodation linked yet</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Once your landlord assigns your +91 mobile number to a room or PG bed, your rent
                schedule, agreement details, and receipts will appear here automatically.
              </p>
              <button
                type="button"
                onClick={onLoadSamplePreview}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
              >
                Load Sample Preview Data
              </button>
            </div>
          ) : (
            <>
              {section === 'home' && (
                <>
                  <div className="space-y-1">
                    <p className="text-sm text-slate-500">Welcome back,</p>
                    <h2 className="text-2xl font-bold text-[#101D3A]">{session.fullName}</h2>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-500">Monthly Rent Amount</p>
                        <p className="text-3xl font-bold font-mono tabular-nums text-[#101D3A] mt-0.5">
                          {formatINR(currentSchedule?.amount || linkedTenant.monthlyRent)}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {currentSchedule
                            ? `${currentSchedule.billingMonth} · Due ${formatDate(currentSchedule.dueDate)}`
                            : `Due on the ${linkedTenant.dueDay}th of every month`}
                        </p>
                      </div>
                      <SemanticStatus status={currentSchedule?.status || 'pending'} />
                    </div>

                    {currentSchedule && currentSchedule.status !== 'paid' && (
                      <div className="pt-2 space-y-3">
                        <button
                          type="button"
                          disabled={paying}
                          onClick={handleInitiateRentPayment}
                          className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] disabled:opacity-60 rounded-lg transition-colors"
                        >
                          {paying ? 'Checking Cashfree gateway...' : `Pay Rent · ${formatINR(currentSchedule.amount)}`}
                        </button>
                        {paymentMessage && (
                          <div className="rounded-xl bg-[#F5F8FC] border border-slate-200 p-4 flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                            <Info className="h-4 w-4 text-[#087E8B] shrink-0 mt-0.5" />
                            <p>{paymentMessage}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold text-[#101D3A]">Recent Transactions</h3>
                      <button
                        type="button"
                        onClick={() => onChangeSection('payments')}
                        className="text-xs font-semibold text-[#087E8B] hover:underline"
                      >
                        View all
                      </button>
                    </div>
                    {tenantPayments.length === 0 ? (
                      <p className="text-sm text-slate-500">No verified payments recorded yet.</p>
                    ) : (
                      <ul className="divide-y divide-slate-100">
                        {tenantPayments.slice(0, 3).map((p) => (
                          <li key={p.id} className="py-3 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-medium text-[#101D3A]">{p.billingMonth}</p>
                              <p className="text-xs text-slate-500 font-mono">{p.referenceId}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-mono font-semibold text-[#101D3A] tabular-nums">
                                {formatINR(p.amount)}
                              </p>
                              <button
                                type="button"
                                onClick={() => setActiveReceipt(p)}
                                className="text-xs font-medium text-[#087E8B] hover:underline"
                              >
                                Receipt
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Sponsored card strictly away from payment confirmation button */}
                  <SponsoredSlot ads={db.sponsoredAds} role="tenant" />
                </>
              )}

              {section === 'accommodation' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
                    <h2 className="text-lg font-bold text-[#101D3A]">
                      {linkedProperty?.name || 'Linked Accommodation'}
                    </h2>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                      <div>
                        <dt className="text-xs text-slate-500">Property Address</dt>
                        <dd className="font-medium text-[#18243A] mt-0.5">
                          {linkedProperty
                            ? `${linkedProperty.address}, ${linkedProperty.city}, ${linkedProperty.state}`
                            : '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Room / Bed</dt>
                        <dd className="font-medium text-[#18243A] mt-0.5">
                          Room {linkedRoom?.roomNumber || '—'} · Floor {linkedRoom?.floorNumber ?? '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Monthly Rent</dt>
                        <dd className="font-mono font-semibold text-[#101D3A] tabular-nums mt-0.5">
                          {formatINR(linkedTenant.monthlyRent)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Security Deposit</dt>
                        <dd className="font-mono font-semibold text-[#101D3A] tabular-nums mt-0.5">
                          {formatINR(linkedTenant.securityDeposit)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Agreement Period</dt>
                        <dd className="font-medium text-[#18243A] mt-0.5">
                          {formatDate(linkedTenant.agreementStart)} – {formatDate(linkedTenant.agreementEnd)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Rent Due Day</dt>
                        <dd className="font-medium text-[#18243A] mt-0.5">
                          {linkedTenant.dueDay}th of every month
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <form
                    onSubmit={handleCreateRepair}
                    className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4"
                  >
                    <div className="flex items-center gap-2">
                      <Wrench className="h-4 w-4 text-[#087E8B]" />
                      <h3 className="text-base font-semibold text-[#101D3A]">Request Maintenance</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        placeholder="Issue title (e.g. Tap leaking)"
                        value={repairForm.title}
                        onChange={(e) => setRepairForm({ ...repairForm, title: e.target.value })}
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <select
                        value={repairForm.category}
                        onChange={(e) => setRepairForm({ ...repairForm, category: e.target.value })}
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        <option>Plumbing</option>
                        <option>Electrical</option>
                        <option>Internet / Wi-Fi</option>
                        <option>Furniture</option>
                        <option>Cleaning</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <textarea
                      rows={3}
                      placeholder="Describe the issue clearly..."
                      value={repairForm.description}
                      onChange={(e) => setRepairForm({ ...repairForm, description: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
                    >
                      Submit Request
                    </button>

                    {tenantRepairs.length > 0 && (
                      <div className="pt-4 border-t border-slate-100 space-y-2.5">
                        {tenantRepairs.map((r) => (
                          <div key={r.id} className="flex items-center justify-between gap-3 text-sm">
                            <span className="text-[#18243A] font-medium">{r.title}</span>
                            <SemanticStatus status={r.status} />
                          </div>
                        ))}
                      </div>
                    )}
                  </form>
                </div>
              )}

              {section === 'payments' && (
                <div className="space-y-5">
                  <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200">
                      <h2 className="text-sm font-semibold text-[#101D3A]">Rent Schedule & Payment History</h2>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-[#F5F8FC] text-xs font-semibold text-slate-600 border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-3">Month</th>
                            <th className="px-4 py-3">Due Date</th>
                            <th className="px-4 py-3 text-right">Amount</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Receipt</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {tenantSchedules.map((s) => {
                            const pay = tenantPayments.find((p) => p.scheduleId === s.id);
                            return (
                              <tr key={s.id}>
                                <td className="px-4 py-3 font-medium text-[#101D3A]">{s.billingMonth}</td>
                                <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                                  {formatDate(s.dueDate)}
                                </td>
                                <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold">
                                  {formatINR(s.amount)}
                                </td>
                                <td className="px-4 py-3">
                                  <SemanticStatus status={s.status} />
                                </td>
                                <td className="px-4 py-3 text-right">
                                  {pay ? (
                                    <button
                                      type="button"
                                      onClick={() => setActiveReceipt(pay)}
                                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#087E8B] hover:underline"
                                    >
                                      <Receipt className="h-3.5 w-3.5" />
                                      Download
                                    </button>
                                  ) : (
                                    <span className="text-xs text-slate-400">—</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {section === 'notifications' && (
                <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <p className="p-8 text-center text-sm text-slate-500">No reminders or updates yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className="p-5 space-y-1">
                        <p className="text-sm font-semibold text-[#101D3A]">{n.title}</p>
                        <p className="text-sm text-slate-600">{n.body}</p>
                        <p className="text-xs text-slate-400 font-mono">{formatDate(n.createdAt)}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {section === 'profile' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onUpdateSession({ ...session, ...profileForm });
                    onNotify('success', 'Profile updated.');
                  }}
                  className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 max-w-xl"
                >
                  <h2 className="text-base font-semibold text-[#101D3A]">Personal Information</h2>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                    <input
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Mobile (+91)</label>
                      <input
                        value={profileForm.mobile}
                        onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
                    >
                      Save Profile
                    </button>
                    <button
                      type="button"
                      onClick={onLogout}
                      className="px-5 py-2.5 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg"
                    >
                      Logout
                    </button>
                  </div>
                </form>
              )}

              {section === 'support' && (
                <form
                  onSubmit={handleSupportSubmit}
                  className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 max-w-xl"
                >
                  <h2 className="text-base font-semibold text-[#101D3A]">Need help?</h2>
                  <input
                    placeholder="Subject"
                    value={ticketForm.subject}
                    onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <textarea
                    rows={4}
                    placeholder="Describe your question or payment issue..."
                    value={ticketForm.message}
                    onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
                  >
                    Submit Ticket
                  </button>
                </form>
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav (compact <= 15% viewport height) */}
      <nav
        aria-label="Tenant mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white border-t border-slate-200 grid grid-cols-5"
      >
        {TENANT_NAV.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeSection(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                active ? 'text-[#087E8B]' : 'text-slate-500'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate max-w-full px-1">
                {item.id === 'accommodation' ? 'Stay' : item.id === 'payments' ? 'Rent' : item.id === 'notifications' ? 'Alerts' : item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {activeReceipt && (
        <ReceiptModal
          payment={activeReceipt}
          tenant={linkedTenant || undefined}
          property={linkedProperty}
          room={linkedRoom}
          landlordName="Property Owner"
          onClose={() => setActiveReceipt(null)}
        />
      )}
    </div>
  );
}
