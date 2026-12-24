import { ExternalLink } from 'lucide-react';
import { SponsoredAd, UserRole } from '../types/orenzo';
import { adCategoryLabel } from '../data/store';

// Only displays active, admin-created advertisements.
// Renders nothing if none exist (zero fake ads or fake advertisers).
// Never mount this component near payment confirmation buttons.
export function SponsoredSlot({
  ads,
  role,
}: {
  ads: SponsoredAd[];
  role: UserRole;
}) {
  const activeAds = ads.filter(
    (ad) => ad.isActive && (ad.targetRole === 'all' || ad.targetRole === role)
  );

  if (activeAds.length === 0) return null;

  return (
    <section aria-label="Sponsored services" className="space-y-3 pt-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium text-slate-500">
          Sponsored · Home & Rental Services
        </h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeAds.slice(0, 2).map((ad) => (
          <div
            key={ad.id}
            className="bg-white rounded-xl border border-slate-200/80 p-5 flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-[#101D3A]">Sponsored</span>
                <span aria-hidden="true">·</span>
                <span>{adCategoryLabel(ad.category)}</span>
                <span aria-hidden="true">·</span>
                <span>{ad.sponsorName}</span>
              </div>
              <h4 className="text-sm font-semibold text-[#101D3A]">{ad.headline}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{ad.description}</p>
            </div>
            <div>
              <a
                href={ad.destinationUrl.startsWith('http') ? ad.destinationUrl : '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087E8B] hover:text-[#066670]"
              >
                {ad.ctaLabel}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
