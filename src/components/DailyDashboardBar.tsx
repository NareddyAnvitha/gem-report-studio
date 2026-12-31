import { Diamond, FileCheck2, Gem, Sparkles } from 'lucide-react';
import { DailyCounts } from '../types/report';

interface DailyDashboardBarProps {
  counts: DailyCounts;
  todayDate: string;
}

export function DailyDashboardBar({ counts, todayDate }: DailyDashboardBarProps) {
  const cards = [
    {
      label: 'Total Reports Today',
      value: counts.total,
      icon: FileCheck2,
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Diamond Reports',
      value: counts.diamond,
      icon: Diamond,
      color: 'text-slate-700 bg-white border-slate-200',
    },
    {
      label: 'Gemstone Reports',
      value: counts.gemstone,
      icon: Gem,
      color: 'text-slate-700 bg-white border-slate-200',
    },
    {
      label: 'Jewellery Reports',
      value: counts.jewelry,
      icon: Sparkles,
      color: 'text-slate-700 bg-white border-slate-200',
    },
  ];

  return (
    <section aria-label="Daily Report Dashboard" className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-base font-semibold tracking-tight text-slate-900">
            Gem &amp; Jewelry Report Studio
          </h1>
          <p className="text-xs text-slate-500">
            Daily activity summary &middot; <span className="font-cert-mono">{todayDate}</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 ${card.color}`}
              >
                <Icon className="h-4 w-4 shrink-0 opacity-80" />
                <div className="min-w-0">
                  <div className="truncate text-[11px] font-medium opacity-75">{card.label}</div>
                  <div className="font-cert-mono text-sm font-semibold leading-tight">
                    {card.value}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
