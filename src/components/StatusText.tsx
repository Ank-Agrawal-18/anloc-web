import { CheckCircle2, Clock, AlertCircle, XCircle, Wrench } from 'lucide-react';

export function SemanticStatus({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const s = status.toLowerCase();
  if (s === 'paid' || s === 'verified_paid' || s === 'resolved' || s === 'active' || s === 'occupied') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label || status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</span>
      </span>
    );
  }
  if (s === 'overdue' || s === 'failed' || s === 'high' || s === 'vacated') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] whitespace-nowrap">
        {s === 'failed' ? (
          <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>{label || status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</span>
      </span>
    );
  }
  if (s === 'in_progress' || s === 'maintenance') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#087E8B] whitespace-nowrap">
        <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label || status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</span>
      </span>
    );
  }
  if (s === 'pending' || s === 'open' || s === 'in_review' || s === 'initiated' || s === 'partially_occupied' || s === 'notice_period') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309] whitespace-nowrap">
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label || status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center text-xs font-medium text-slate-600 whitespace-nowrap">
      {label || status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
    </span>
  );
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  return (
    <div className="relative w-full h-full bg-[#101D3A]/5 overflow-hidden">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className={className}
        onError={(e) => {
          const target = e.currentTarget;
          target.style.display = 'none';
          const sibling = target.nextElementSibling as HTMLElement | null;
          if (sibling) sibling.style.display = 'flex';
        }}
      />
      <div
        className="hidden absolute inset-0 items-center justify-center bg-[#101D3A] text-white/90 p-6 text-center text-sm font-medium"
      >
        <span>{fallbackTitle || alt}</span>
      </div>
    </div>
  );
}
