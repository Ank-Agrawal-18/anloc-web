import { OrenzoDatabase, RentSchedule, PropertyType, AdCategory } from '../types/orenzo';

export const STORAGE_KEY = 'orenzo_workspace_v1';
export const SESSION_KEY = 'orenzo_session_v1';

export const ORENZO_LOGO_URL = '/assets/aistudio/WhatsApp_Image_2026-12-22_at_5.40.50_PM_ad30e96b.jpeg';

export const HERO_IMAGE_URL = '/src/assets/images/hero_orenzo_rental_1798100081802.jpg';
export const LANDLORD_IMAGE_URL = '/src/assets/images/orenzo_landlord_suite_1798100080818.jpg';
export const PG_IMAGE_URL = '/src/assets/images/orenzo_pg_living_1798100080614.jpg';
export const TENANT_IMAGE_URL = '/src/assets/images/orenzo_tenant_home_1798100081625.jpg';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function propertyTypeLabel(type: PropertyType): string {
  switch (type) {
    case 'apartment':
      return 'Apartment';
    case 'independent_house':
      return 'Independent House';
    case 'pg_hostel':
      return 'PG / Hostel';
    case 'commercial':
      return 'Commercial';
  }
}

export function adCategoryLabel(cat: AdCategory): string {
  switch (cat) {
    case 'furniture':
      return 'Furniture';
    case 'broadband':
      return 'Broadband & Internet';
    case 'cleaning':
      return 'Cleaning & Maintenance';
    case 'moving':
      return 'Moving & Shifting';
    case 'home_services':
      return 'Home Services';
  }
}

export function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

// Empty-by-default production-honest state.
// Users start cleanly with zero fake user records; they can add real records
// OR explicitly click "Load Sample Portfolio (Preview)" inside the workspace.
export function createEmptyDatabase(): OrenzoDatabase {
  return {
    users: [],
    properties: [],
    rooms: [],
    tenants: [],
    rentSchedules: [],
    payments: [],
    expenses: [],
    maintenanceRequests: [],
    notifications: [],
    sponsoredAds: [],
    supportTickets: [],
    reminderSettings: {
      beforeDueDays: 3,
      sendOnDueDate: true,
      sendOverdueFollowUp: true,
      stopOnVerifiedPayment: true,
    },
  };
}

// Optional explicit preview dataset (never presented as real live user data).
export function createSamplePreviewDatabase(landlordId: string): OrenzoDatabase {
  const prop1 = 'prop_sample_residency';
  const prop2 = 'prop_sample_pg';

  return {
    users: [],
    properties: [
      {
        id: prop1,
        landlordId,
        name: 'Sample — Indiranagar Residency',
        address: '12th Main Road, HAL 2nd Stage (Placeholder Address)',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560038',
        type: 'apartment',
        floors: 3,
        description: 'Sample residential apartment building created for local workspace preview.',
        createdAt: '2026-08-01',
      },
      {
        id: prop2,
        landlordId,
        name: 'Sample — Koramangala Executive PG',
        address: '4th Block, Near Sony Signal (Placeholder Address)',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560034',
        type: 'pg_hostel',
        floors: 2,
        description: 'Sample multi-bed PG property demonstrating floor, room, and bed tracking.',
        createdAt: '2026-09-10',
      },
    ],
    rooms: [
      {
        id: 'room_101',
        propertyId: prop1,
        landlordId,
        roomNumber: '101',
        floorNumber: 1,
        roomType: '2bhk',
        monthlyRent: 28000,
        totalBeds: 1,
        status: 'occupied',
        amenities: ['Balcony', 'AC', 'Geyser', 'Covered Parking'],
        beds: [{ id: 'bed_101_a', label: 'Unit 101', monthlyRent: 28000, isOccupied: true, tenantId: 'ten_1' }],
      },
      {
        id: 'room_102',
        propertyId: prop1,
        landlordId,
        roomNumber: '102',
        floorNumber: 1,
        roomType: '1bhk',
        monthlyRent: 18500,
        totalBeds: 1,
        status: 'occupied',
        amenities: ['Modular Kitchen', 'Geyser', 'Power Backup'],
        beds: [{ id: 'bed_102_a', label: 'Unit 102', monthlyRent: 18500, isOccupied: true, tenantId: 'ten_2' }],
      },
      {
        id: 'room_201',
        propertyId: prop1,
        landlordId,
        roomNumber: '201',
        floorNumber: 2,
        roomType: '2bhk',
        monthlyRent: 29500,
        totalBeds: 1,
        status: 'vacant',
        amenities: ['Balcony', 'Modular Kitchen', 'Wi-Fi Conduit'],
        beds: [{ id: 'bed_201_a', label: 'Unit 201', monthlyRent: 29500, isOccupied: false, tenantId: null }],
      },
      {
        id: 'room_pg_201',
        propertyId: prop2,
        landlordId,
        roomNumber: 'PG-201',
        floorNumber: 2,
        roomType: 'double',
        monthlyRent: 11000,
        totalBeds: 2,
        status: 'partially_occupied',
        amenities: ['Study Desk', 'Wardrobe', 'High-Speed Wi-Fi', 'Housekeeping'],
        beds: [
          { id: 'bed_pg_201_a', label: 'Bed A', monthlyRent: 11000, isOccupied: true, tenantId: 'ten_3' },
          { id: 'bed_pg_201_b', label: 'Bed B', monthlyRent: 11000, isOccupied: false, tenantId: null },
        ],
      },
      {
        id: 'room_pg_202',
        propertyId: prop2,
        landlordId,
        roomNumber: 'PG-202',
        floorNumber: 2,
        roomType: 'triple',
        monthlyRent: 8500,
        totalBeds: 3,
        status: 'occupied',
        amenities: ['Wardrobe', 'Study Lamp', 'RO Water', 'Wi-Fi'],
        beds: [
          { id: 'bed_pg_202_a', label: 'Bed A', monthlyRent: 8500, isOccupied: true, tenantId: 'ten_4' },
          { id: 'bed_pg_202_b', label: 'Bed B', monthlyRent: 8500, isOccupied: true, tenantId: 'ten_5' },
          { id: 'bed_pg_202_c', label: 'Bed C', monthlyRent: 8500, isOccupied: false, tenantId: null },
        ],
      },
    ],
    tenants: [
      {
        id: 'ten_1',
        landlordId,
        propertyId: prop1,
        roomId: 'room_101',
        fullName: 'Sample Tenant A (2BHK)',
        mobile: '9800000001',
        email: 'tenant-a@example.com',
        monthlyRent: 28000,
        dueDay: 5,
        securityDeposit: 84000,
        agreementStart: '2026-04-01',
        agreementEnd: '2027-02-28',
        status: 'active',
      },
      {
        id: 'ten_2',
        landlordId,
        propertyId: prop1,
        roomId: 'room_102',
        fullName: 'Sample Tenant B (1BHK)',
        mobile: '9800000002',
        email: 'tenant-b@example.com',
        monthlyRent: 18500,
        dueDay: 5,
        securityDeposit: 55500,
        agreementStart: '2026-06-01',
        agreementEnd: '2027-04-30',
        status: 'active',
      },
      {
        id: 'ten_3',
        landlordId,
        propertyId: prop2,
        roomId: 'room_pg_201',
        bedId: 'bed_pg_201_a',
        fullName: 'Sample PG Resident C',
        mobile: '9800000003',
        email: 'resident-c@example.com',
        monthlyRent: 11000,
        dueDay: 1,
        securityDeposit: 22000,
        agreementStart: '2026-09-01',
        agreementEnd: '2027-08-31',
        status: 'active',
      },
      {
        id: 'ten_4',
        landlordId,
        propertyId: prop2,
        roomId: 'room_pg_202',
        bedId: 'bed_pg_202_a',
        fullName: 'Sample PG Resident D',
        mobile: '9800000004',
        email: 'resident-d@example.com',
        monthlyRent: 8500,
        dueDay: 5,
        securityDeposit: 17000,
        agreementStart: '2026-07-01',
        agreementEnd: '2027-05-31',
        status: 'active',
      },
      {
        id: 'ten_5',
        landlordId,
        propertyId: prop2,
        roomId: 'room_pg_202',
        bedId: 'bed_pg_202_b',
        fullName: 'Sample PG Resident E',
        mobile: '9800000005',
        email: 'resident-e@example.com',
        monthlyRent: 8500,
        dueDay: 5,
        securityDeposit: 17000,
        agreementStart: '2026-10-01',
        agreementEnd: '2027-08-31',
        status: 'active',
      },
    ],
    rentSchedules: [
      {
        id: 'sch_1',
        landlordId,
        tenantId: 'ten_1',
        propertyId: prop1,
        roomId: 'room_101',
        billingMonth: 'December 2026',
        dueDate: '2026-12-05',
        amount: 28000,
        status: 'paid',
        paidAt: '2026-12-04T10:22:00Z',
        reminderStage: 0,
        referenceId: 'PREVIEW_CF_892101',
      },
      {
        id: 'sch_2',
        landlordId,
        tenantId: 'ten_2',
        propertyId: prop1,
        roomId: 'room_102',
        billingMonth: 'December 2026',
        dueDate: '2026-12-27',
        amount: 18500,
        status: 'pending',
        reminderStage: 1,
      },
      {
        id: 'sch_3',
        landlordId,
        tenantId: 'ten_3',
        propertyId: prop2,
        roomId: 'room_pg_201',
        billingMonth: 'December 2026',
        dueDate: '2026-12-01',
        amount: 11000,
        status: 'overdue',
        reminderStage: 3,
      },
      {
        id: 'sch_4',
        landlordId,
        tenantId: 'ten_4',
        propertyId: prop2,
        roomId: 'room_pg_202',
        billingMonth: 'December 2026',
        dueDate: '2026-12-05',
        amount: 8500,
        status: 'paid',
        paidAt: '2026-12-03T15:10:00Z',
        reminderStage: 0,
        referenceId: 'PREVIEW_CF_892104',
      },
      {
        id: 'sch_5',
        landlordId,
        tenantId: 'ten_5',
        propertyId: prop2,
        roomId: 'room_pg_202',
        billingMonth: 'December 2026',
        dueDate: '2026-12-28',
        amount: 8500,
        status: 'pending',
        reminderStage: 0,
      },
    ],
    payments: [
      {
        id: 'pay_1',
        scheduleId: 'sch_1',
        landlordId,
        tenantId: 'ten_1',
        orderId: 'ORZ_SAMPLE_202612_01',
        referenceId: 'PREVIEW_CF_892101',
        amount: 28000,
        method: 'UPI (Preview)',
        status: 'verified_paid',
        billingMonth: 'December 2026',
        createdAt: '2026-12-04T10:21:00Z',
        verifiedAt: '2026-12-04T10:22:00Z',
        receiptNumber: 'ORZ-RCP-2026-001',
        note: 'Sample preview record — not a real bank settlement.',
      },
      {
        id: 'pay_2',
        scheduleId: 'sch_4',
        landlordId,
        tenantId: 'ten_4',
        orderId: 'ORZ_SAMPLE_202612_04',
        referenceId: 'PREVIEW_CF_892104',
        amount: 8500,
        method: 'NetBanking (Preview)',
        status: 'verified_paid',
        billingMonth: 'December 2026',
        createdAt: '2026-12-03T15:09:00Z',
        verifiedAt: '2026-12-03T15:10:00Z',
        receiptNumber: 'ORZ-RCP-2026-002',
        note: 'Sample preview record — not a real bank settlement.',
      },
    ],
    expenses: [
      {
        id: 'exp_1',
        landlordId,
        propertyId: prop1,
        category: 'Electricity',
        amount: 4200,
        date: '2026-12-06',
        description: 'Common corridor and lift electricity bill (Sample)',
      },
      {
        id: 'exp_2',
        landlordId,
        propertyId: prop2,
        category: 'Internet',
        amount: 1999,
        date: '2026-12-02',
        description: 'Fiber broadband monthly plan for 2nd floor PG (Sample)',
      },
      {
        id: 'exp_3',
        landlordId,
        propertyId: prop2,
        category: 'Cleaning',
        amount: 6500,
        date: '2026-12-05',
        description: 'Weekly deep cleaning & common area housekeeping (Sample)',
      },
    ],
    maintenanceRequests: [
      {
        id: 'mnt_1',
        landlordId,
        tenantId: 'ten_2',
        propertyId: prop1,
        roomId: 'room_102',
        title: 'Kitchen sink faucet dripping',
        category: 'Plumbing',
        priority: 'medium',
        description: 'Minor slow leak under the sink mixer. Needs washer replacement.',
        status: 'open',
        createdAt: '2026-12-18',
      },
      {
        id: 'mnt_2',
        landlordId,
        tenantId: 'ten_3',
        propertyId: prop2,
        roomId: 'room_pg_201',
        title: 'Study lamp socket loose',
        category: 'Electrical',
        priority: 'low',
        description: 'Left desk power point is loose when plugging in laptop charger.',
        status: 'in_progress',
        createdAt: '2026-12-14',
      },
    ],
    notifications: [
      {
        id: 'ntf_1',
        userId: landlordId,
        role: 'landlord',
        title: 'Overdue rent reminder queued',
        body: 'Sample PG Resident C (PG-201 · Bed A) has an overdue balance of ₹11,000 for December 2026.',
        type: 'overdue',
        isRead: false,
        createdAt: '2026-12-19T09:00:00Z',
        idempotencyKey: 'sample_overdue_sch_3',
      },
      {
        id: 'ntf_2',
        userId: landlordId,
        role: 'landlord',
        title: 'Preview payment receipt generated',
        body: 'Sample Tenant A recorded ₹28,000 via verified preview webhook. Reminders stopped automatically.',
        type: 'payment_confirmed',
        isRead: false,
        createdAt: '2026-12-04T10:22:00Z',
        idempotencyKey: 'sample_paid_sch_1',
      },
    ],
    sponsoredAds: [],
    supportTickets: [],
    reminderSettings: {
      beforeDueDays: 3,
      sendOnDueDate: true,
      sendOverdueFollowUp: true,
      stopOnVerifiedPayment: true,
    },
  };
}

export function loadDatabase(): OrenzoDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyDatabase();
    const parsed = JSON.parse(raw) as Partial<OrenzoDatabase>;
    return {
      ...createEmptyDatabase(),
      ...parsed,
      reminderSettings: {
        ...createEmptyDatabase().reminderSettings,
        ...(parsed.reminderSettings || {}),
      },
    };
  } catch {
    return createEmptyDatabase();
  }
}

export function saveDatabase(db: OrenzoDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (value: string | number) => {
    const s = String(value ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function computeMonthlySummary(schedules: RentSchedule[]) {
  return schedules.reduce(
    (acc, s) => {
      acc.expected += s.amount;
      if (s.status === 'paid') acc.received += s.amount;
      else if (s.status === 'overdue') acc.overdue += s.amount;
      else acc.pending += s.amount;
      return acc;
    },
    { expected: 0, received: 0, pending: 0, overdue: 0 }
  );
}
