import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  tone: 'success' | 'error' | 'info';
  text: string;
}

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: ToastMessage | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;

  const toneClasses =
    toast.tone === 'success'
      ? 'bg-white border-[#15803D]/30 text-[#18243A]'
      : toast.tone === 'error'
      ? 'bg-white border-[#B91C1C]/30 text-[#18243A]'
      : 'bg-white border-[#087E8B]/30 text-[#18243A]';

  const Icon =
    toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? AlertCircle : Info;
  const iconColor =
    toast.tone === 'success'
      ? 'text-[#15803D]'
      : toast.tone === 'error'
      ? 'text-[#B91C1C]'
      : 'text-[#087E8B]';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 max-w-md w-[calc(100vw-2.5rem)] border rounded-xl shadow-lg px-4 py-3.5 flex items-start gap-3 animate-fade-in no-print ${toneClasses}`}
    >
      <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColor}`} aria-hidden="true" />
      <p className="text-sm leading-relaxed flex-1">{toast.text}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-slate-400 hover:text-slate-700 p-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087E8B]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
