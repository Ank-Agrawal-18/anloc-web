export type UserRole = 'landlord' | 'tenant' | 'admin';

export type PublicPage =
  | 'home'
  | 'about'
  | 'features'
  | 'landlords'
  | 'tenants'
  | 'how-it-works'
  | 'contact'
  | 'faq'
  | 'privacy'
  | 'terms'
  | 'refund'
  | 'support';

export type AppView =
  | { kind: 'public'; page: PublicPage }
  | { kind: 'auth'; mode: 'login' | 'register' | 'role-select' | 'admin-login' }
  | { kind: 'landlord'; section: LandlordSection }
  | { kind: 'tenant'; section: TenantSection }
  | { kind: 'admin'; section: AdminSection };

export type LandlordSection =
  | 'overview'
  | 'properties'
  | 'rooms'
  | 'tenants'
  | 'rent'
  | 'payments'
  | 'expenses'
  | 'maintenance'
  | 'reports'
  | 'notifications'
  | 'profile'
  | 'settings'
  | 'support';

export type TenantSection =
  | 'home'
  | 'accommodation'
  | 'payments'
  | 'notifications'
  | 'profile'
  | 'support';

export type AdminSection =
  | 'dashboard'
  | 'users'
  | 'landlords'
  | 'tenants'
  | 'properties'
  | 'transactions'
  | 'issues'
  | 'ads'
  | 'tickets'
  | 'reports'
  | 'settings';

export type PropertyType = 'apartment' | 'independent_house' | 'pg_hostel' | 'commercial';
export type RoomType = 'single' | 'double' | 'triple' | 'shared' | 'studio' | '1bhk' | '2bhk' | '3bhk';
export type RoomStatus = 'vacant' | 'partially_occupied' | 'occupied' | 'maintenance';
export type RentStatus = 'paid' | 'pending' | 'overdue';
export type PaymentStatus = 'initiated' | 'verified_paid' | 'failed';
export type MaintenanceStatus = 'open' | 'in_progress' | 'resolved';
export type AdCategory = 'furniture' | 'broadband' | 'cleaning' | 'moving' | 'home_services';

export interface UserSession {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  role: UserRole;
  city: string;
  state: string;
  businessName?: string;
  authMode: 'sandbox_preview' | 'supabase_live';
  authenticatedAt: string;
  linkedTenantId?: string;
}

export interface Property {
  id: string;
  landlordId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  type: PropertyType;
  floors: number;
  description: string;
  createdAt: string;
}

export interface Bed {
  id: string;
  label: string;
  monthlyRent: number;
  isOccupied: boolean;
  tenantId: string | null;
}

export interface Room {
  id: string;
  propertyId: string;
  landlordId: string;
  roomNumber: string;
  floorNumber: number;
  roomType: RoomType;
  monthlyRent: number;
  totalBeds: number;
  status: RoomStatus;
  amenities: string[];
  beds: Bed[];
}

export interface TenantRecord {
  id: string;
  landlordId: string;
  propertyId: string;
  roomId: string;
  bedId?: string;
  fullName: string;
  mobile: string;
  email: string;
  monthlyRent: number;
  dueDay: number;
  securityDeposit: number;
  agreementStart: string;
  agreementEnd: string;
  status: 'active' | 'notice_period' | 'vacated';
}

export interface RentSchedule {
  id: string;
  landlordId: string;
  tenantId: string;
  propertyId: string;
  roomId: string;
  billingMonth: string;
  dueDate: string;
  amount: number;
  status: RentStatus;
  paidAt?: string;
  reminderStage: number;
  referenceId?: string;
}

export interface PaymentRecord {
  id: string;
  scheduleId: string;
  landlordId: string;
  tenantId: string;
  orderId: string;
  referenceId: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  billingMonth: string;
  createdAt: string;
  verifiedAt?: string;
  note?: string;
  receiptNumber?: string;
}

export interface ExpenseRecord {
  id: string;
  landlordId: string;
  propertyId: string;
  category: 'Maintenance' | 'Electricity' | 'Water' | 'Internet' | 'Staff Salary' | 'Property Tax' | 'Cleaning' | 'Other';
  amount: number;
  date: string;
  description: string;
}

export interface MaintenanceRequest {
  id: string;
  landlordId: string;
  tenantId: string;
  propertyId: string;
  roomId: string;
  title: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  description: string;
  status: MaintenanceStatus;
  createdAt: string;
  resolvedAt?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  role: UserRole | 'all';
  title: string;
  body: string;
  type: 'rent_reminder' | 'payment_confirmed' | 'maintenance_update' | 'announcement' | 'overdue';
  isRead: boolean;
  createdAt: string;
  idempotencyKey?: string;
}

export interface SponsoredAd {
  id: string;
  sponsorName: string;
  category: AdCategory;
  headline: string;
  description: string;
  ctaLabel: string;
  destinationUrl: string;
  targetRole: 'all' | 'landlord' | 'tenant';
  isActive: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketRef: string;
  userName: string;
  email: string;
  role: UserRole | 'visitor';
  subject: string;
  message: string;
  status: 'open' | 'in_review' | 'resolved';
  adminReply?: string;
  createdAt: string;
}

export interface IntegrationStatusResponse {
  status: string;
  service: string;
  timestamp: string;
  integrations: {
    supabase: { configured: boolean; label: string; envVars: string[] };
    cashfree: {
      configured: boolean;
      webhookSecretConfigured: boolean;
      environment: string;
      label: string;
      envVars: string[];
    };
    sms: {
      configured: boolean;
      provider: string | null;
      senderId: string;
      label: string;
      envVars: string[];
    };
  };
}

export interface AnlocDatabase {
  users: UserSession[];
  properties: Property[];
  rooms: Room[];
  tenants: TenantRecord[];
  rentSchedules: RentSchedule[];
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  maintenanceRequests: MaintenanceRequest[];
  notifications: NotificationItem[];
  sponsoredAds: SponsoredAd[];
  supportTickets: SupportTicket[];
  reminderSettings: {
    beforeDueDays: number;
    sendOnDueDate: boolean;
    sendOverdueFollowUp: boolean;
    stopOnVerifiedPayment: boolean;
  };
}
