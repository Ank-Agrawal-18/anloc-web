import { Printer, X, CheckCircle2 } from 'lucide-react';
import { PaymentRecord, Property, Room, TenantRecord } from '../types/orenzo';
import { BrandLogo } from './BrandLogo';
import { formatDate, formatINR } from '../data/store';

export function ReceiptModal({
  payment,
  tenant,
  property,
  room,
  landlordName,
  onClose,
}: {
  payment: PaymentRecord;
  tenant?: TenantRecord;
  property?: Property;
  room?: Room;
  landlordName: string;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#101D3A]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Digital Rent Receipt"
    >
      <div className="bg-white w-full max-w-xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-fade-in">
        <div className="flex items-center justify-between px-6 py-4 bg-[#F5F8FC] border-b border-slate-200 no-print">
          <h2 className="text-sm font-semibold text-[#101D3A]">Digital Rent Receipt</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg transition-colors whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt"
              className="p-1.5 text-slate-500 hover:text-[#101D3A] rounded-lg hover:bg-slate-200/60"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <BrandLogo tone="light" size="md" />
              <p className="text-xs text-slate-500 mt-2">Rent Management, Made Simple.</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Receipt No.</p>
              <p className="text-sm font-mono font-semibold text-[#101D3A] tabular-nums">
                {payment.receiptNumber || payment.orderId}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {formatDate(payment.verifiedAt || payment.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between bg-[#F5F8FC] rounded-xl px-5 py-4 border border-slate-200/70">
            <div>
              <p className="text-xs text-slate-500">Amount Received</p>
              <p className="text-2xl font-bold text-[#101D3A] font-mono tabular-nums mt-0.5">
                {formatINR(payment.amount)}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                <CheckCircle2 className="h-4 w-4" />
                Verified Receipt
              </span>
              <p className="text-xs text-slate-500 mt-1">{payment.billingMonth}</p>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Received From (Tenant)</dt>
              <dd className="font-medium text-[#18243A] mt-0.5">{tenant?.fullName || 'Tenant Record'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Received By (Landlord)</dt>
              <dd className="font-medium text-[#18243A] mt-0.5">{landlordName}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Property & Room</dt>
              <dd className="font-medium text-[#18243A] mt-0.5">
                {property ? `${property.name} · Room ${room?.roomNumber || '—'}` : 'Accommodation Unit'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Payment Reference</dt>
              <dd className="font-mono text-xs text-[#18243A] mt-1 tabular-nums">{payment.referenceId}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Payment Method</dt>
              <dd className="font-medium text-[#18243A] mt-0.5">{payment.method}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Order Reference</dt>
              <dd className="font-mono text-xs text-[#18243A] mt-1 tabular-nums">{payment.orderId}</dd>
            </div>
          </dl>

          <div className="pt-4 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
            {payment.note || 'Generated digitally through ORENZO.'} This receipt template contains no invented tax registrations or statutory claims. Replace landlord PAN / address placeholders before official HRA submission.
          </div>
        </div>
      </div>
    </div>
  );
}
