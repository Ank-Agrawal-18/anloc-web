import { ORENZO_LOGO_URL } from '../data/store';

interface BrandLogoProps {
  tone?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  onClick?: () => void;
}

export function BrandLogo({ tone = 'light', size = 'md', showText = true, onClick }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textClass =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';
  const colorClass = tone === 'dark' ? 'text-white' : 'text-[#101D3A]';

  const content = (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className={`${iconSize} inline-flex items-center justify-center rounded-lg bg-white overflow-hidden shrink-0 ${
          tone === 'dark' ? 'p-1' : 'p-0.5 border border-slate-200/70'
        }`}
      >
        <img
          src={ORENZO_LOGO_URL}
          alt="ORENZO official logo"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
        />
      </span>
      {showText && (
        <span className={`${textClass} font-bold tracking-tight ${colorClass} whitespace-nowrap shrink-0`}>
          ORENZO
        </span>
      )}
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087E8B] rounded-lg"
      >
        {content}
      </button>
    );
  }

  return content;
}
