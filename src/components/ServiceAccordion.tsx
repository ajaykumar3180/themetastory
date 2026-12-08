import React, { useState } from 'react';
import { Check, Clapperboard, Layers, TrendingUp } from 'lucide-react';
import { siteData } from '../data/siteData';
import './ServicesShowcase.css';

const ICONS = [TrendingUp, Clapperboard, Layers] as const;

/** Three service cards; the open one floods navy from its icon and shows its details. */
export const ServiceAccordion: React.FC = () => {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div data-keep-clear className="portal-pillars-grid mt-4 sm:mt-5 space-y-2 sm:space-y-2.5">
      {siteData.services.items.map((service, i) => {
        const Icon = ICONS[i % ICONS.length];
        const active = open === i;
        return (
          <div key={service.id} className="portal-pillar-card">
            <div className={`sv-card ${active ? 'is-open' : ''}`}>
              <span aria-hidden="true" className="sv-flood" />
              <h3>
                <button
                  type="button"
                  id={`service-${service.id}`}
                  aria-expanded={active}
                  aria-controls={`service-${service.id}-panel`}
                  onClick={() => setOpen(active ? null : i)}
                  className="sv-head"
                >
                  <span aria-hidden="true" className="sv-icon">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="sv-tag">{service.tag}</span>
                    <span className="block font-display text-sm font-black leading-snug sm:text-[15px]">
                      {service.title}
                    </span>
                  </span>
                  <span aria-hidden="true" className="sv-plus" />
                </button>
              </h3>
              <div
                id={`service-${service.id}-panel`}
                role="region"
                aria-labelledby={`service-${service.id}`}
                className="sv-panel"
              >
                <div className="min-h-0 overflow-hidden">
                  <div className="px-3.5 pb-4 sm:px-4">
                    <p className="sv-line text-xs leading-relaxed text-white/85 sm:text-[13px]">
                      {service.description}
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {service.deliverables.map((item, n) => (
                        <li
                          key={item}
                          className="sv-line flex items-center gap-2 text-xs font-semibold text-white"
                          style={{ '--n': n + 1 } as React.CSSProperties}
                        >
                          <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#E5B946]" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
