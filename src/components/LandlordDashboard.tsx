import { useMemo, useState } from 'react';
import {
  BarChart3,
  BedDouble,
  Bell,
  Building2,
  CalendarClock,
  CreditCard,
  Download,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Receipt,
  Settings,
  Trash2,
  User,
  Users,
  Wallet,
  Wrench,
  X,
  CheckCircle2,
  Pencil,
  Database,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Bed,
  ExpenseRecord,
  IntegrationStatusResponse,
  LandlordSection,
  MaintenanceRequest,
  OrenzoDatabase,
  PaymentRecord,
  Property,
  PropertyType,
  Room,
  RoomType,
  SupportTicket,
  TenantRecord,
  UserSession,
} from '../types/orenzo';
import {
  computeMonthlySummary,
  createId,
  exportToCsv,
  formatDate,
  formatINR,
  propertyTypeLabel,
} from '../data/store';
import { BrandLogo } from './BrandLogo';
import { SemanticStatus } from './StatusText';
import { ReceiptModal } from './ReceiptModal';
import { SponsoredSlot } from './SponsoredSlot';

interface LandlordDashboardProps {
  session: UserSession;
  section: LandlordSection;
  db: OrenzoDatabase;
  integrationStatus: IntegrationStatusResponse | null;
  onChangeSection: (section: LandlordSection) => void;
  onUpdateDb: (updater: (prev: OrenzoDatabase) => OrenzoDatabase) => void;
  onUpdateSession: (next: UserSession) => void;
  onLoadSamplePreview: () => void;
  onLogout: () => void;
  onNotify: (tone: 'success' | 'error' | 'info', text: string) => void;
}

const SIDEBAR_ITEMS: { id: LandlordSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'properties', label: 'My Properties', icon: Building2 },
  { id: 'rooms', label: 'Rooms', icon: BedDouble },
  { id: 'tenants', label: 'Tenants', icon: Users },
  { id: 'rent', label: 'Rent Management', icon: CalendarClock },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'expenses', label: 'Expenses', icon: Wallet },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'support', label: 'Help & Support', icon: HelpCircle },
];

export function LandlordDashboard({
  session,
  section,
  db,
  integrationStatus,
  onChangeSection,
  onUpdateDb,
  onUpdateSession,
  onLoadSamplePreview,
  onLogout,
  onNotify,
}: LandlordDashboardProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<PaymentRecord | null>(null);

  // Scoped landlord records
  const properties = useMemo(() => db.properties.filter((p) => p.landlordId === session.id), [db.properties, session.id]);
  const rooms = useMemo(() => db.rooms.filter((r) => r.landlordId === session.id), [db.rooms, session.id]);
  const tenants = useMemo(() => db.tenants.filter((t) => t.landlordId === session.id), [db.tenants, session.id]);
  const schedules = useMemo(() => db.rentSchedules.filter((s) => s.landlordId === session.id), [db.rentSchedules, session.id]);
  const payments = useMemo(() => db.payments.filter((p) => p.landlordId === session.id), [db.payments, session.id]);
  const expenses = useMemo(() => db.expenses.filter((e) => e.landlordId === session.id), [db.expenses, session.id]);
  const requests = useMemo(() => db.maintenanceRequests.filter((m) => m.landlordId === session.id), [db.maintenanceRequests, session.id]);
  const notifications = useMemo(
    () => db.notifications.filter((n) => n.userId === session.id || n.role === 'landlord' || n.role === 'all'),
    [db.notifications, session.id]
  );

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const occupiedRooms = rooms.filter((r) => r.status === 'occupied' || r.status === 'partially_occupied').length;
  const vacantRooms = rooms.filter((r) => r.status === 'vacant').length;
  const totalBeds = rooms.reduce((sum, r) => sum + r.beds.length, 0);
  const occupiedBeds = rooms.reduce((sum, r) => sum + r.beds.filter((b) => b.isOccupied).length, 0);
  const rentSummary = computeMonthlySummary(schedules);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Form states
  const [editingPropId, setEditingPropId] = useState<string | null>(null);
  const [propForm, setPropForm] = useState({
    name: '',
    address: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '',
    type: 'apartment' as PropertyType,
    floors: 1,
    description: '',
  });
  const [roomForm, setRoomForm] = useState({
    propertyId: '',
    roomNumber: '',
    floorNumber: 1,
    roomType: 'double' as RoomType,
    monthlyRent: 12000,
    totalBeds: 2,
    amenities: 'Wi-Fi, Wardrobe, Study Desk',
  });
  const [tenantForm, setTenantForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    propertyId: '',
    roomId: '',
    bedId: '',
    monthlyRent: 12000,
    dueDay: 5,
    securityDeposit: 24000,
    agreementStart: '2026-12-01',
    agreementEnd: '2027-10-31',
  });
  const [expenseForm, setExpenseForm] = useState({
    propertyId: '',
    category: 'Maintenance' as ExpenseRecord['category'],
    amount: '',
    date: '2026-12-24',
    description: '',
  });
  const [rentFilter, setRentFilter] = useState<'all' | 'paid' | 'pending' | 'overdue'>('all');
  const [profileForm, setProfileForm] = useState({
    fullName: session.fullName,
    mobile: session.mobile,
    email: session.email,
    businessName: session.businessName || '',
    city: session.city,
    state: session.state,
  });
  const [ticketForm, setTicketForm] = useState({ subject: '', message: '' });

  const handleSaveProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propForm.name.trim() || !propForm.address.trim()) {
      onNotify('error', 'Property name and address are required.');
      return;
    }
    if (editingPropId) {
      onUpdateDb((prev) => ({
        ...prev,
        properties: prev.properties.map((p) =>
          p.id === editingPropId ? { ...p, ...propForm, name: propForm.name.trim(), address: propForm.address.trim() } : p
        ),
      }));
      setEditingPropId(null);
      onNotify('success', 'Property updated.');
    } else {
      const next: Property = {
        id: createId('prop'),
        landlordId: session.id,
        name: propForm.name.trim(),
        address: propForm.address.trim(),
        city: propForm.city.trim(),
        state: propForm.state.trim(),
        pincode: propForm.pincode.trim(),
        type: propForm.type,
        floors: Math.max(1, Number(propForm.floors) || 1),
        description: propForm.description.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onUpdateDb((prev) => ({ ...prev, properties: [next, ...prev.properties] }));
      onNotify('success', `Added property "${next.name}".`);
    }
    setPropForm({
      name: '',
      address: '',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '',
      type: 'apartment',
      floors: 1,
      description: '',
    });
  };

  const handleDeleteProperty = (id: string) => {
    onUpdateDb((prev) => ({
      ...prev,
      properties: prev.properties.filter((p) => p.id !== id),
      rooms: prev.rooms.filter((r) => r.propertyId !== id),
      tenants: prev.tenants.filter((t) => t.propertyId !== id),
      rentSchedules: prev.rentSchedules.filter((s) => s.propertyId !== id),
    }));
    onNotify('info', 'Property and linked units removed from local workspace.');
  };

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const targetProp = roomForm.propertyId || properties[0]?.id;
    if (!targetProp) {
      onNotify('error', 'Create a property first before adding rooms.');
      return;
    }
    if (!roomForm.roomNumber.trim()) {
      onNotify('error', 'Room number is required.');
      return;
    }
    const bedCount = Math.max(1, Number(roomForm.totalBeds) || 1);
    const beds: Bed[] = Array.from({ length: bedCount }, (_, idx) => ({
      id: createId('bed'),
      label: bedCount === 1 ? `Unit ${roomForm.roomNumber.trim()}` : `Bed ${String.fromCharCode(65 + idx)}`,
      monthlyRent: Number(roomForm.monthlyRent) || 0,
      isOccupied: false,
      tenantId: null,
    }));

    const room: Room = {
      id: createId('room'),
      propertyId: targetProp,
      landlordId: session.id,
      roomNumber: roomForm.roomNumber.trim(),
      floorNumber: Math.max(0, Number(roomForm.floorNumber) || 1),
      roomType: roomForm.roomType,
      monthlyRent: Number(roomForm.monthlyRent) || 0,
      totalBeds: bedCount,
      status: 'vacant',
      amenities: roomForm.amenities
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      beds,
    };

    onUpdateDb((prev) => ({ ...prev, rooms: [room, ...prev.rooms] }));
    setRoomForm((r) => ({ ...r, roomNumber: '' }));
    onNotify('success', `Room ${room.roomNumber} created with ${bedCount} ${bedCount === 1 ? 'unit' : 'beds'}.`);
  };

  const handleAddTenant = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedProp = tenantForm.propertyId || properties[0]?.id;
    const availRooms = rooms.filter((r) => r.propertyId === selectedProp);
    const selectedRoom = availRooms.find((r) => r.id === tenantForm.roomId) || availRooms[0];

    if (!tenantForm.fullName.trim() || !/^[6-9]\d{9}$/.test(tenantForm.mobile.trim())) {
      onNotify('error', 'Enter tenant name and a valid 10-digit Indian mobile number.');
      return;
    }
    if (!selectedProp || !selectedRoom) {
      onNotify('error', 'Select an existing property and room before adding a tenant.');
      return;
    }

    const freeBed = selectedRoom.beds.find((b) => b.id === tenantForm.bedId && !b.isOccupied)
      || selectedRoom.beds.find((b) => !b.isOccupied);

    const tenantId = createId('ten');
    const tenant: TenantRecord = {
      id: tenantId,
      landlordId: session.id,
      propertyId: selectedProp,
      roomId: selectedRoom.id,
      bedId: freeBed?.id,
      fullName: tenantForm.fullName.trim(),
      mobile: tenantForm.mobile.trim(),
      email: tenantForm.email.trim(),
      monthlyRent: Number(tenantForm.monthlyRent) || selectedRoom.monthlyRent,
      dueDay: Math.min(28, Math.max(1, Number(tenantForm.dueDay) || 5)),
      securityDeposit: Number(tenantForm.securityDeposit) || 0,
      agreementStart: tenantForm.agreementStart,
      agreementEnd: tenantForm.agreementEnd,
      status: 'active',
    };

    const scheduleDue = `2026-12-${String(tenant.dueDay).padStart(2, '0')}`;
    const schedule = {
      id: createId('sch'),
      landlordId: session.id,
      tenantId,
      propertyId: selectedProp,
      roomId: selectedRoom.id,
      billingMonth: 'December 2026',
      dueDate: scheduleDue,
      amount: tenant.monthlyRent,
      status: 'pending' as const,
      reminderStage: 0,
    };

    onUpdateDb((prev) => ({
      ...prev,
      tenants: [tenant, ...prev.tenants],
      rentSchedules: [schedule, ...prev.rentSchedules],
      rooms: prev.rooms.map((r) => {
        if (r.id !== selectedRoom.id) return r;
        const nextBeds = r.beds.map((b) =>
          freeBed && b.id === freeBed.id ? { ...b, isOccupied: true, tenantId } : b
        );
        const occCount = nextBeds.filter((b) => b.isOccupied).length;
        const status =
          occCount === 0 ? 'vacant' : occCount < nextBeds.length ? 'partially_occupied' : 'occupied';
        return { ...r, beds: nextBeds, status };
      }),
    }));

    setTenantForm((t) => ({ ...t, fullName: '', mobile: '', email: '' }));
    onNotify('success', `Tenant ${tenant.fullName} assigned to Room ${selectedRoom.roomNumber}.`);
  };

  const handleSimulateVerifiedPayment = (scheduleId: string) => {
    const sch = schedules.find((s) => s.id === scheduleId);
    if (!sch || sch.status === 'paid') return;

    const receiptNumber = `ORZ-RCP-${new Date().getFullYear()}-${String(payments.length + 1).padStart(3, '0')}`;
    const payment: PaymentRecord = {
      id: createId('pay'),
      scheduleId: sch.id,
      landlordId: session.id,
      tenantId: sch.tenantId,
      orderId: `ORZ_TEST_${Date.now().toString().slice(-6)}`,
      referenceId: `PREVIEW_WH_${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      amount: sch.amount,
      method: 'Cashfree Sandbox Webhook (Test)',
      status: 'verified_paid',
      billingMonth: sch.billingMonth,
      createdAt: new Date().toISOString(),
      verifiedAt: new Date().toISOString(),
      receiptNumber,
      note: 'Simulated backend webhook event for preview testing — no real money transferred.',
    };

    const tenant = tenants.find((t) => t.id === sch.tenantId);

    onUpdateDb((prev) => ({
      ...prev,
      rentSchedules: prev.rentSchedules.map((s) =>
        s.id === sch.id
          ? { ...s, status: 'paid', paidAt: payment.verifiedAt, referenceId: payment.referenceId, reminderStage: 0 }
          : s
      ),
      payments: [payment, ...prev.payments],
      notifications: [
        {
          id: createId('ntf'),
          userId: session.id,
          role: 'landlord',
          title: 'Payment confirmed & reminders stopped (Preview)',
          body: `${tenant?.fullName || 'Tenant'} · ${formatINR(sch.amount)} recorded via test webhook (${receiptNumber}).`,
          type: 'payment_confirmed',
          isRead: false,
          createdAt: new Date().toISOString(),
          idempotencyKey: `paid_${sch.id}`,
        },
        ...prev.notifications,
      ],
    }));
    onNotify('success', `Test webhook verified. Receipt ${receiptNumber} created and reminders stopped.`);
  };

  const handleRunReminderPreview = async () => {
    if (schedules.length === 0) {
      onNotify('info', 'No rent schedules available to evaluate.');
      return;
    }
    try {
      const payload = schedules.map((s) => ({
        id: s.id,
        tenantName: tenants.find((t) => t.id === s.tenantId)?.fullName || 'Tenant',
        dueDate: s.dueDate,
        status: s.status,
        amount: s.amount,
      }));
      const res = await fetch('/api/reminders/preview-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schedules: payload }),
      });
      const data = await res.json();
      const dueCount = (data.actions || []).filter(
        (a: { action: string }) => a.action === 'overdue_notice' || a.action === 'due_today_reminder' || a.action === 'upcoming_reminder'
      ).length;
      const suppressed = (data.actions || []).filter(
        (a: { action: string }) => a.action === 'suppressed_paid'
      ).length;

      onNotify(
        'info',
        `Reminder check complete: ${dueCount} pending/overdue eligible, ${suppressed} suppressed because paid. Live SMS requires SMS provider setup.`
      );
    } catch {
      onNotify('error', 'Unable to run reminder preview job.');
    }
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const targetProp = expenseForm.propertyId || properties[0]?.id;
    const amt = Number(expenseForm.amount);
    if (!targetProp || !amt || amt <= 0 || !expenseForm.description.trim()) {
      onNotify('error', 'Select property, positive amount, and description.');
      return;
    }
    const exp: ExpenseRecord = {
      id: createId('exp'),
      landlordId: session.id,
      propertyId: targetProp,
      category: expenseForm.category,
      amount: amt,
      date: expenseForm.date,
      description: expenseForm.description.trim(),
    };
    onUpdateDb((prev) => ({ ...prev, expenses: [exp, ...prev.expenses] }));
    setExpenseForm((prev) => ({ ...prev, amount: '', description: '' }));
    onNotify('success', `Expense of ${formatINR(amt)} logged.`);
  };

  const handleUpdateMaintenance = (id: string, status: MaintenanceRequest['status']) => {
    onUpdateDb((prev) => ({
      ...prev,
      maintenanceRequests: prev.maintenanceRequests.map((m) =>
        m.id === id
          ? { ...m, status, resolvedAt: status === 'resolved' ? new Date().toISOString().slice(0, 10) : undefined }
          : m
      ),
    }));
    onNotify('success', `Maintenance request marked ${status.replace('_', ' ')}.`);
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ticketForm.subject.trim().length < 3 || ticketForm.message.trim().length < 10) {
      onNotify('error', 'Enter a subject and at least 10 characters describing the issue.');
      return;
    }
    const ticket: SupportTicket = {
      id: createId('tkt'),
      ticketRef: `TKT-${Date.now().toString().slice(-6)}`,
      userName: session.fullName,
      email: session.email,
      role: 'landlord',
      subject: ticketForm.subject.trim(),
      message: ticketForm.message.trim(),
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    onUpdateDb((prev) => ({ ...prev, supportTickets: [ticket, ...prev.supportTickets] }));
    setTicketForm({ subject: '', message: '' });
    onNotify('success', `Support ticket ${ticket.ticketRef} sent to Admin queue.`);
  };

  const chartData = [
    { name: 'Expected', amount: rentSummary.expected },
    { name: 'Received', amount: rentSummary.received },
    { name: 'Pending', amount: rentSummary.pending },
    { name: 'Overdue', amount: rentSummary.overdue },
  ];

  const sectionLabel = SIDEBAR_ITEMS.find((i) => i.id === section)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#101D3A] text-slate-300 shrink-0 sticky top-0 h-screen">
        <div className="px-5 h-16 flex items-center border-b border-white/10">
          <BrandLogo tone="dark" size="sm" onClick={() => onChangeSection('overview')} />
        </div>
        <div className="px-5 py-3 border-b border-white/10 text-xs">
          <p className="font-semibold text-white truncate">{session.fullName}</p>
          <p className="text-slate-400">Landlord Workspace · Local Preview</p>
        </div>
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5" aria-label="Landlord navigation">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeSection(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#087E8B] text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'notifications' && unreadCount > 0 && (
                  <span className="text-xs font-mono tabular-nums">{unreadCount}</span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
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
              {SIDEBAR_ITEMS.map((item) => {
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
            <div className="p-3 border-t border-white/10">
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-[#101D3A] rounded-lg hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="truncate">
              <p className="text-xs text-slate-500">Landlord Dashboard / {sectionLabel}</p>
              <h1 className="text-base sm:text-lg font-bold text-[#101D3A] truncate">{sectionLabel}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {properties.length === 0 && (
              <button
                type="button"
                onClick={onLoadSamplePreview}
                className="px-3.5 py-2 text-xs font-semibold text-[#087E8B] border border-[#087E8B]/40 hover:bg-[#087E8B]/5 rounded-lg whitespace-nowrap"
              >
                Load Sample Preview
              </button>
            )}
            <button
              type="button"
              onClick={() => onChangeSection('properties')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Property
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6 animate-fade-in">
          {section === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Properties', value: properties.length, mono: true },
                  { label: 'Total Rooms', value: rooms.length, mono: true },
                  { label: 'Occupied Rooms', value: occupiedRooms, mono: true },
                  { label: 'Vacant Rooms', value: vacantRooms, mono: true },
                  { label: 'Total Tenants', value: tenants.length, mono: true },
                  { label: 'Monthly Rent Expected', value: formatINR(rentSummary.expected), mono: true },
                  { label: 'Rent Received', value: formatINR(rentSummary.received), mono: true, tone: 'text-[#15803D]' },
                  { label: 'Pending / Overdue', value: `${formatINR(rentSummary.pending)} · ${formatINR(rentSummary.overdue)}`, mono: true, tone: 'text-[#B91C1C]' },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-1.5">
                    <p className="text-xs text-slate-500">{kpi.label}</p>
                    <p className={`text-lg sm:text-xl font-bold font-mono tabular-nums ${kpi.tone || 'text-[#101D3A]'}`}>
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {properties.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center space-y-4">
                  <Database className="h-8 w-8 text-[#087E8B] mx-auto" />
                  <h2 className="text-lg font-bold text-[#101D3A]">Your workspace starts clean</h2>
                  <p className="text-sm text-slate-600 max-w-lg mx-auto">
                    Add your first real apartment, house, or PG property — or load a clearly
                    labelled sample preview dataset to explore room occupancy, beds, rent
                    schedules, digital receipts, and CSV reports.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => onChangeSection('properties')}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
                    >
                      Add First Property
                    </button>
                    <button
                      type="button"
                      onClick={onLoadSamplePreview}
                      className="px-5 py-2.5 text-sm font-medium text-[#101D3A] border border-slate-300 hover:bg-[#F5F8FC] rounded-lg"
                    >
                      Load Sample Portfolio (Preview)
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-base font-semibold text-[#101D3A]">Monthly Rent Breakdown</h2>
                        <p className="text-xs text-slate-500">December 2026 · INR</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onChangeSection('rent')}
                        className="text-xs font-semibold text-[#087E8B] hover:underline"
                      >
                        Manage schedule
                      </button>
                    </div>
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                          <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                          <Tooltip formatter={(value) => formatINR(Number(value || 0))} />
                          <Bar dataKey="amount" fill="#087E8B" radius={[6, 6, 0, 0]} maxBarSize={56} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-6 space-y-5">
                    <h2 className="text-base font-semibold text-[#101D3A]">PG Bed & Expense Snapshot</h2>
                    <dl className="divide-y divide-slate-100 text-sm">
                      <div className="py-3 flex items-center justify-between">
                        <dt className="text-slate-600">Total Beds / Units</dt>
                        <dd className="font-mono font-semibold text-[#101D3A] tabular-nums">{totalBeds}</dd>
                      </div>
                      <div className="py-3 flex items-center justify-between">
                        <dt className="text-slate-600">Occupied Beds</dt>
                        <dd className="font-mono font-semibold text-[#15803D] tabular-nums">{occupiedBeds}</dd>
                      </div>
                      <div className="py-3 flex items-center justify-between">
                        <dt className="text-slate-600">Vacant Beds</dt>
                        <dd className="font-mono font-semibold text-[#B45309] tabular-nums">{totalBeds - occupiedBeds}</dd>
                      </div>
                      <div className="py-3 flex items-center justify-between">
                        <dt className="text-slate-600">Expenses Logged</dt>
                        <dd className="font-mono font-semibold text-[#101D3A] tabular-nums">{formatINR(totalExpenses)}</dd>
                      </div>
                      <div className="py-3 flex items-center justify-between">
                        <dt className="text-slate-600">Open Maintenance</dt>
                        <dd className="font-mono font-semibold text-[#101D3A] tabular-nums">
                          {requests.filter((r) => r.status !== 'resolved').length}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              )}

              <SponsoredSlot ads={db.sponsoredAds} role="landlord" />
            </>
          )}

          {section === 'properties' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSaveProperty}
                className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-6 space-y-4 h-fit"
              >
                <h2 className="text-base font-semibold text-[#101D3A]">
                  {editingPropId ? 'Edit Property' : 'Add New Property'}
                </h2>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Property Name</label>
                  <input
                    required
                    value={propForm.name}
                    onChange={(e) => setPropForm({ ...propForm, name: e.target.value })}
                    placeholder="e.g. Greenview Residency"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Address</label>
                  <input
                    required
                    value={propForm.address}
                    onChange={(e) => setPropForm({ ...propForm, address: e.target.value })}
                    placeholder="Street, area, landmark"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">City</label>
                    <input
                      value={propForm.city}
                      onChange={(e) => setPropForm({ ...propForm, city: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">State</label>
                    <input
                      value={propForm.state}
                      onChange={(e) => setPropForm({ ...propForm, state: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Property Type</label>
                    <select
                      value={propForm.type}
                      onChange={(e) => setPropForm({ ...propForm, type: e.target.value as PropertyType })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="apartment">Apartment</option>
                      <option value="independent_house">Independent House</option>
                      <option value="pg_hostel">PG / Hostel</option>
                      <option value="commercial">Commercial</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Total Floors</label>
                    <input
                      type="number"
                      min={1}
                      value={propForm.floors}
                      onChange={(e) => setPropForm({ ...propForm, floors: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={propForm.description}
                    onChange={(e) => setPropForm({ ...propForm, description: e.target.value })}
                    placeholder="Key highlights, parking, rules..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
                  >
                    {editingPropId ? 'Save Changes' : 'Add Property'}
                  </button>
                  {editingPropId && (
                    <button
                      type="button"
                      onClick={() => setEditingPropId(null)}
                      className="px-4 py-2.5 text-sm font-medium border border-slate-300 rounded-lg"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="lg:col-span-7 space-y-4">
                {properties.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200/80 p-8 text-center text-sm text-slate-500">
                    No properties added yet. Use the form on the left to add your first property.
                  </div>
                ) : (
                  properties.map((p) => {
                    const propRooms = rooms.filter((r) => r.propertyId === p.id);
                    const propBeds = propRooms.reduce((s, r) => s + r.beds.length, 0);
                    return (
                      <div key={p.id} className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-3">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs text-[#087E8B] font-medium">
                              {propertyTypeLabel(p.type)} · {p.floors} Floors · {propRooms.length} Rooms · {propBeds} Beds/Units
                            </p>
                            <h3 className="text-lg font-bold text-[#101D3A] mt-0.5">{p.name}</h3>
                            <p className="text-sm text-slate-600">
                              {p.address}, {p.city}, {p.state}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              aria-label="Edit property"
                              onClick={() => {
                                setEditingPropId(p.id);
                                setPropForm({
                                  name: p.name,
                                  address: p.address,
                                  city: p.city,
                                  state: p.state,
                                  pincode: p.pincode,
                                  type: p.type,
                                  floors: p.floors,
                                  description: p.description,
                                });
                              }}
                              className="p-2 text-slate-500 hover:text-[#101D3A] hover:bg-slate-100 rounded-lg"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              aria-label="Delete property"
                              onClick={() => handleDeleteProperty(p.id)}
                              className="p-2 text-slate-500 hover:text-[#B91C1C] hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        {p.description && <p className="text-xs text-slate-500">{p.description}</p>}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {section === 'rooms' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleAddRoom}
                className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 p-6 space-y-4 h-fit"
              >
                <h2 className="text-base font-semibold text-[#101D3A]">Add Room / PG Beds</h2>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Property</label>
                  <select
                    value={roomForm.propertyId || properties[0]?.id || ''}
                    onChange={(e) => setRoomForm({ ...roomForm, propertyId: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {properties.length === 0 && <option value="">Add a property first</option>}
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Room Number</label>
                    <input
                      required
                      value={roomForm.roomNumber}
                      onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
                      placeholder="e.g. 204"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Floor</label>
                    <input
                      type="number"
                      min={0}
                      value={roomForm.floorNumber}
                      onChange={(e) => setRoomForm({ ...roomForm, floorNumber: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Room Type</label>
                    <select
                      value={roomForm.roomType}
                      onChange={(e) => setRoomForm({ ...roomForm, roomType: e.target.value as RoomType })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="single">Single Sharing</option>
                      <option value="double">Double Sharing</option>
                      <option value="triple">Triple Sharing</option>
                      <option value="shared">PG Shared</option>
                      <option value="studio">Studio</option>
                      <option value="1bhk">1 BHK</option>
                      <option value="2bhk">2 BHK</option>
                      <option value="3bhk">3 BHK</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Total Beds</label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={roomForm.totalBeds}
                      onChange={(e) => setRoomForm({ ...roomForm, totalBeds: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Monthly Rent per Bed / Unit (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={roomForm.monthlyRent}
                    onChange={(e) => setRoomForm({ ...roomForm, monthlyRent: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Amenities (comma-separated)</label>
                  <input
                    value={roomForm.amenities}
                    onChange={(e) => setRoomForm({ ...roomForm, amenities: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
                >
                  Create Room
                </button>
              </form>

              <div className="lg:col-span-8 space-y-4">
                {rooms.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200/80 p-8 text-center text-sm text-slate-500">
                    No rooms created yet.
                  </div>
                ) : (
                  rooms.map((r) => {
                    const prop = properties.find((p) => p.id === r.propertyId);
                    return (
                      <div key={r.id} className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs text-slate-500">
                              {prop?.name || 'Property'} · Floor {r.floorNumber} · {r.roomType.toUpperCase()}
                            </p>
                            <h3 className="text-base font-bold text-[#101D3A] mt-0.5">
                              Room {r.roomNumber} — {formatINR(r.monthlyRent)} / month
                            </h3>
                          </div>
                          <SemanticStatus status={r.status} />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                          {r.beds.map((b) => {
                            const t = tenants.find((item) => item.id === b.tenantId);
                            return (
                              <div
                                key={b.id}
                                className="rounded-lg bg-[#F5F8FC] border border-slate-200/80 p-3 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#101D3A]">{b.label}</p>
                                  <p className="text-xs text-slate-500 truncate">
                                    {b.isOccupied ? t?.fullName || 'Occupied' : 'Vacant'}
                                  </p>
                                </div>
                                <SemanticStatus status={b.isOccupied ? 'occupied' : 'vacant'} />
                              </div>
                            );
                          })}
                        </div>
                        {r.amenities.length > 0 && (
                          <p className="text-xs text-slate-500">{r.amenities.join(' · ')}</p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {section === 'tenants' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleAddTenant}
                className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 p-6 space-y-3.5 h-fit"
              >
                <h2 className="text-base font-semibold text-[#101D3A]">Add & Assign Tenant</h2>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Tenant Name</label>
                  <input
                    required
                    value={tenantForm.fullName}
                    onChange={(e) => setTenantForm({ ...tenantForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Mobile (+91)</label>
                    <input
                      required
                      maxLength={10}
                      value={tenantForm.mobile}
                      onChange={(e) => setTenantForm({ ...tenantForm, mobile: e.target.value.replace(/\D/g, '') })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={tenantForm.email}
                      onChange={(e) => setTenantForm({ ...tenantForm, email: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Property</label>
                  <select
                    value={tenantForm.propertyId || properties[0]?.id || ''}
                    onChange={(e) => setTenantForm({ ...tenantForm, propertyId: e.target.value, roomId: '' })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {properties.length === 0 && <option value="">Add property first</option>}
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Assigned Room</label>
                  <select
                    value={tenantForm.roomId}
                    onChange={(e) => setTenantForm({ ...tenantForm, roomId: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {rooms
                      .filter((r) => r.propertyId === (tenantForm.propertyId || properties[0]?.id))
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          Room {r.roomNumber} ({formatINR(r.monthlyRent)})
                        </option>
                      ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Monthly Rent (₹)</label>
                    <input
                      type="number"
                      value={tenantForm.monthlyRent}
                      onChange={(e) => setTenantForm({ ...tenantForm, monthlyRent: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Due Day (1-28)</label>
                    <input
                      type="number"
                      min={1}
                      max={28}
                      value={tenantForm.dueDay}
                      onChange={(e) => setTenantForm({ ...tenantForm, dueDay: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Security Deposit (₹)</label>
                  <input
                    type="number"
                    value={tenantForm.securityDeposit}
                    onChange={(e) => setTenantForm({ ...tenantForm, securityDeposit: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Agreement Start</label>
                    <input
                      type="date"
                      value={tenantForm.agreementStart}
                      onChange={(e) => setTenantForm({ ...tenantForm, agreementStart: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Agreement End</label>
                    <input
                      type="date"
                      value={tenantForm.agreementEnd}
                      onChange={(e) => setTenantForm({ ...tenantForm, agreementEnd: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
                >
                  Save Tenant & Create Rent Due
                </button>
              </form>

              <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#F5F8FC] text-xs font-semibold text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Tenant</th>
                        <th className="px-4 py-3">Unit</th>
                        <th className="px-4 py-3 text-right">Rent</th>
                        <th className="px-4 py-3 text-right">Deposit</th>
                        <th className="px-4 py-3">Agreement</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tenants.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                            No tenants added yet.
                          </td>
                        </tr>
                      ) : (
                        tenants.map((t) => {
                          const prop = properties.find((p) => p.id === t.propertyId);
                          const room = rooms.find((r) => r.id === t.roomId);
                          return (
                            <tr key={t.id} className="hover:bg-[#F5F8FC]/60">
                              <td className="px-4 py-3">
                                <p className="font-semibold text-[#101D3A]">{t.fullName}</p>
                                <p className="text-xs text-slate-500 font-mono">+91 {t.mobile}</p>
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-600">
                                {prop?.name || '—'} · Room {room?.roomNumber || '—'}
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums font-medium">
                                {formatINR(t.monthlyRent)}
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600">
                                {formatINR(t.securityDeposit)}
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                                {formatDate(t.agreementStart)} – {formatDate(t.agreementEnd)}
                              </td>
                              <td className="px-4 py-3">
                                <SemanticStatus status={t.status} />
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {section === 'rent' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                  {(['all', 'paid', 'pending', 'overdue'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setRentFilter(tab)}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors capitalize ${
                        rentFilter === tab ? 'bg-white text-[#101D3A] shadow-sm' : 'text-slate-600 hover:text-[#101D3A]'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleRunReminderPreview}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#101D3A] bg-white border border-slate-300 hover:bg-[#F5F8FC] rounded-lg"
                >
                  <Bell className="h-3.5 w-3.5 text-[#087E8B]" />
                  Run Reminder Evaluation
                </button>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#F5F8FC] text-xs font-semibold text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Tenant & Unit</th>
                        <th className="px-4 py-3">Month</th>
                        <th className="px-4 py-3">Due Date</th>
                        <th className="px-4 py-3 text-right">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {schedules
                        .filter((s) => (rentFilter === 'all' ? true : s.status === rentFilter))
                        .map((s) => {
                          const t = tenants.find((item) => item.id === s.tenantId);
                          const r = rooms.find((item) => item.id === s.roomId);
                          const payment = payments.find((p) => p.scheduleId === s.id && p.status === 'verified_paid');
                          return (
                            <tr key={s.id} className="hover:bg-[#F5F8FC]/60">
                              <td className="px-4 py-3">
                                <p className="font-semibold text-[#101D3A]">{t?.fullName || 'Tenant'}</p>
                                <p className="text-xs text-slate-500">Room {r?.roomNumber || '—'}</p>
                              </td>
                              <td className="px-4 py-3 text-slate-600">{s.billingMonth}</td>
                              <td className="px-4 py-3 text-xs font-mono text-slate-600 whitespace-nowrap">
                                {formatDate(s.dueDate)}
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold">
                                {formatINR(s.amount)}
                              </td>
                              <td className="px-4 py-3">
                                <SemanticStatus status={s.status} />
                              </td>
                              <td className="px-4 py-3 text-right">
                                {s.status === 'paid' && payment ? (
                                  <button
                                    type="button"
                                    onClick={() => setActiveReceipt(payment)}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#087E8B] hover:underline whitespace-nowrap"
                                  >
                                    <Receipt className="h-3.5 w-3.5" />
                                    Receipt
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleSimulateVerifiedPayment(s.id)}
                                    className="text-xs font-semibold text-[#101D3A] hover:text-[#087E8B] whitespace-nowrap"
                                  >
                                    Simulate Verified Webhook
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      {schedules.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                            No rent schedules created yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="text-xs text-slate-500">
                Note: Rent is never marked paid from frontend clicks in production. “Simulate Verified Webhook” exists strictly in local preview mode to test receipt generation and automatic reminder suppression.
              </p>
            </div>
          )}

          {section === 'payments' && (
            <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F5F8FC] text-xs font-semibold text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Receipt / Order</th>
                      <th className="px-4 py-3">Tenant</th>
                      <th className="px-4 py-3">Reference</th>
                      <th className="px-4 py-3">Method</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payments.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                          No verified payment transactions recorded yet.
                        </td>
                      </tr>
                    ) : (
                      payments.map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-3 font-mono text-xs">{p.receiptNumber || p.orderId}</td>
                          <td className="px-4 py-3">{tenants.find((t) => t.id === p.tenantId)?.fullName || 'Tenant'}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.referenceId}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{p.method}</td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold">
                            {formatINR(p.amount)}
                          </td>
                          <td className="px-4 py-3">
                            <SemanticStatus status={p.status} />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setActiveReceipt(p)}
                              className="text-xs font-semibold text-[#087E8B] hover:underline"
                            >
                              View Receipt
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'expenses' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleAddExpense}
                className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 p-6 space-y-4 h-fit"
              >
                <h2 className="text-base font-semibold text-[#101D3A]">Log Property Expense</h2>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Property</label>
                  <select
                    value={expenseForm.propertyId || properties[0]?.id || ''}
                    onChange={(e) => setExpenseForm({ ...expenseForm, propertyId: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {properties.length === 0 && <option value="">Add property first</option>}
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={expenseForm.category}
                    onChange={(e) =>
                      setExpenseForm({ ...expenseForm, category: e.target.value as ExpenseRecord['category'] })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {['Maintenance', 'Electricity', 'Water', 'Internet', 'Staff Salary', 'Property Tax', 'Cleaning', 'Other'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Amount (₹)</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={expenseForm.amount}
                      onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={expenseForm.date}
                      onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                  <textarea
                    rows={2}
                    required
                    value={expenseForm.description}
                    onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
                >
                  Save Expense
                </button>
              </form>

              <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#101D3A]">Expense History</span>
                  <span className="text-sm font-mono font-bold text-[#101D3A] tabular-nums">
                    Total: {formatINR(totalExpenses)}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#F5F8FC] text-xs font-semibold text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Property</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Description</th>
                        <th className="px-4 py-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {expenses.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                            No expenses logged yet.
                          </td>
                        </tr>
                      ) : (
                        expenses.map((exp) => (
                          <tr key={exp.id}>
                            <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                              {formatDate(exp.date)}
                            </td>
                            <td className="px-4 py-3 text-xs">
                              {properties.find((p) => p.id === exp.propertyId)?.name || '—'}
                            </td>
                            <td className="px-4 py-3 text-xs font-medium">{exp.category}</td>
                            <td className="px-4 py-3 text-xs text-slate-600">{exp.description}</td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold">
                              {formatINR(exp.amount)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {section === 'maintenance' && (
            <div className="space-y-4">
              {requests.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200/80 p-8 text-center text-sm text-slate-500">
                  No maintenance requests recorded yet.
                </div>
              ) : (
                requests.map((m) => {
                  const p = properties.find((item) => item.id === m.propertyId);
                  const r = rooms.find((item) => item.id === m.roomId);
                  return (
                    <div key={m.id} className="bg-white rounded-xl border border-slate-200/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>{p?.name || 'Property'}</span>
                          <span>·</span>
                          <span>Room {r?.roomNumber || '—'}</span>
                          <span>·</span>
                          <span>{m.category}</span>
                          <span>·</span>
                          <span>{formatDate(m.createdAt)}</span>
                        </div>
                        <h3 className="text-base font-semibold text-[#101D3A]">{m.title}</h3>
                        <p className="text-sm text-slate-600">{m.description}</p>
                        <SemanticStatus status={m.status} />
                      </div>
                      <div className="flex flex-wrap gap-2 shrink-0">
                        {m.status === 'open' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateMaintenance(m.id, 'in_progress')}
                            className="px-3.5 py-2 text-xs font-semibold text-[#101D3A] border border-slate-300 hover:bg-[#F5F8FC] rounded-lg"
                          >
                            Mark In Progress
                          </button>
                        )}
                        {m.status !== 'resolved' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateMaintenance(m.id, 'resolved')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {section === 'reports' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  title: 'Monthly Rent Collection CSV',
                  desc: 'Expected, received, pending, and overdue rent schedules with due dates and references.',
                  onExport: () =>
                    exportToCsv(
                      'orenzo-rent-report.csv',
                      ['Tenant', 'Month', 'Due Date', 'Amount INR', 'Status', 'Reference'],
                      schedules.map((s) => [
                        tenants.find((t) => t.id === s.tenantId)?.fullName || '',
                        s.billingMonth,
                        s.dueDate,
                        s.amount,
                        s.status,
                        s.referenceId || '',
                      ])
                    ),
                },
                {
                  title: 'Pending & Overdue Report CSV',
                  desc: 'Unpaid tenant balances prioritised for follow-up and reminder scheduling.',
                  onExport: () =>
                    exportToCsv(
                      'orenzo-pending-overdue.csv',
                      ['Tenant', 'Mobile', 'Due Date', 'Amount INR', 'Status'],
                      schedules
                        .filter((s) => s.status !== 'paid')
                        .map((s) => {
                          const t = tenants.find((item) => item.id === s.tenantId);
                          return [t?.fullName || '', t?.mobile || '', s.dueDate, s.amount, s.status];
                        })
                    ),
                },
                {
                  title: 'Expense Ledger CSV',
                  desc: 'Property-wise maintenance, electricity, staff, internet, and housekeeping expenses.',
                  onExport: () =>
                    exportToCsv(
                      'orenzo-expenses-report.csv',
                      ['Date', 'Property', 'Category', 'Amount INR', 'Description'],
                      expenses.map((e) => [
                        e.date,
                        properties.find((p) => p.id === e.propertyId)?.name || '',
                        e.category,
                        e.amount,
                        e.description,
                      ])
                    ),
                },
              ].map((rep) => (
                <div key={rep.title} className="bg-white rounded-xl border border-slate-200/80 p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <h3 className="text-base font-semibold text-[#101D3A]">{rep.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{rep.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      rep.onExport();
                      onNotify('success', `Downloaded ${rep.title}.`);
                    }}
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#101D3A] hover:bg-[#172B4D] rounded-lg"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download CSV
                  </button>
                </div>
              ))}
            </div>
          )}

          {section === 'notifications' && (
            <div className="bg-white rounded-xl border border-slate-200/80 divide-y divide-slate-100">
              {notifications.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">No notifications yet.</p>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} className="p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-[#101D3A]">{n.title}</h3>
                      <p className="text-sm text-slate-600">{n.body}</p>
                      <p className="text-xs text-slate-400 font-mono">{formatDate(n.createdAt)}</p>
                    </div>
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDb((prev) => ({
                            ...prev,
                            notifications: prev.notifications.map((item) =>
                              item.id === n.id ? { ...item, isRead: true } : item
                            ),
                          }))
                        }
                        className="text-xs font-semibold text-[#087E8B] whitespace-nowrap"
                      >
                        Mark read
                      </button>
                    )}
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
                onNotify('success', 'Landlord profile saved.');
              }}
              className="max-w-xl bg-white rounded-xl border border-slate-200/80 p-6 space-y-4"
            >
              <h2 className="text-base font-semibold text-[#101D3A]">Landlord Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Business / Portfolio Name</label>
                  <input
                    value={profileForm.businessName}
                    onChange={(e) => setProfileForm({ ...profileForm, businessName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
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
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
              >
                Save Profile
              </button>
            </form>
          )}

          {section === 'settings' && (
            <div className="max-w-2xl space-y-5">
              <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#101D3A]">Automatic Rent Reminder Rules</h2>
                <div className="space-y-3 text-sm">
                  <label className="flex items-center justify-between gap-4">
                    <span>Days before due date to remind</span>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={db.reminderSettings.beforeDueDays}
                      onChange={(e) =>
                        onUpdateDb((prev) => ({
                          ...prev,
                          reminderSettings: { ...prev.reminderSettings, beforeDueDays: Number(e.target.value) },
                        }))
                      }
                      className="w-20 px-3 py-1.5 border border-slate-300 rounded-lg font-mono text-right"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-4">
                    <span>Send reminder on due date</span>
                    <input
                      type="checkbox"
                      checked={db.reminderSettings.sendOnDueDate}
                      onChange={(e) =>
                        onUpdateDb((prev) => ({
                          ...prev,
                          reminderSettings: { ...prev.reminderSettings, sendOnDueDate: e.target.checked },
                        }))
                      }
                      className="h-4 w-4 accent-[#087E8B]"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-4">
                    <span>Stop reminders immediately after verified payment</span>
                    <input
                      type="checkbox"
                      checked={db.reminderSettings.stopOnVerifiedPayment}
                      onChange={(e) =>
                        onUpdateDb((prev) => ({
                          ...prev,
                          reminderSettings: { ...prev.reminderSettings, stopOnVerifiedPayment: e.target.checked },
                        }))
                      }
                      className="h-4 w-4 accent-[#087E8B]"
                    />
                  </label>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-3">
                <h2 className="text-base font-semibold text-[#101D3A]">Backend Integration Readiness</h2>
                <ul className="divide-y divide-slate-100 text-sm">
                  {integrationStatus &&
                    Object.values(integrationStatus.integrations).map((intg) => (
                      <li key={intg.label} className="py-3 flex items-center justify-between gap-4">
                        <span className="text-[#18243A] font-medium">{intg.label}</span>
                        <span className={`text-xs font-medium ${intg.configured ? 'text-[#15803D]' : 'text-[#B45309]'}`}>
                          {intg.configured ? 'Configured' : 'Requires Env Setup'}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          )}

          {section === 'support' && (
            <form
              onSubmit={handleSupportSubmit}
              className="max-w-xl bg-white rounded-xl border border-slate-200/80 p-6 space-y-4"
            >
              <h2 className="text-base font-semibold text-[#101D3A]">Contact ORENZO Support</h2>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Subject</label>
                <input
                  value={ticketForm.subject}
                  onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Message</label>
                <textarea
                  rows={4}
                  value={ticketForm.message}
                  onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
              >
                Submit Support Ticket
              </button>
            </form>
          )}
        </main>
      </div>

      {activeReceipt && (
        <ReceiptModal
          payment={activeReceipt}
          tenant={tenants.find((t) => t.id === activeReceipt.tenantId)}
          property={properties.find((p) => p.id === tenants.find((t) => t.id === activeReceipt.tenantId)?.propertyId)}
          room={rooms.find((r) => r.id === tenants.find((t) => t.id === activeReceipt.tenantId)?.roomId)}
          landlordName={session.fullName}
          onClose={() => setActiveReceipt(null)}
        />
      )}
    </div>
  );
}
