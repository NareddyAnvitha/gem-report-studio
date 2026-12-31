import { useState } from 'react';
import { FileText, Search, X } from 'lucide-react';
import { StoredReport } from '../db/reportDb';
import { CATEGORY_META } from '../types/report';

interface HistoryDrawerProps {
  open: boolean;
  reports: StoredReport[];
  onClose: () => void;
  onLoadReport: (report: StoredReport) => void;
}

export function HistoryDrawer({ open, reports, onClose, onLoadReport }: HistoryDrawerProps) {
  const [query, setQuery] = useState('');

  if (!open) return null;

  const normalized = query.trim().toLowerCase();
  const filtered = reports.filter((item) => {
    if (!normalized) return true;
    return (
      item.certificationNumber.toLowerCase().includes(normalized) ||
      item.draft.specimenIdentification.toLowerCase().includes(normalized) ||
      item.draft.comments.toLowerCase().includes(normalized) ||
      CATEGORY_META[item.category].shortLabel.toLowerCase().includes(normalized)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Saved Certificates History</h2>
            <p className="text-xs text-slate-500">
              Stored offline in this browser ({reports.length} total)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-slate-200 px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by No., identification, or comments..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-5">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
              <FileText className="mb-2 h-8 w-8 stroke-[1.5]" />
              <p className="text-xs font-medium text-slate-500">No saved reports found</p>
              <p className="mt-1 text-[11px]">
                Click &ldquo;Download PDF&rdquo; to generate and save a certificate.
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id ?? item.certificationNumber}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 transition hover:border-emerald-300 hover:bg-emerald-50/30"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-cert-mono text-xs font-semibold text-emerald-800">
                      {item.certificationNumber}
                    </span>
                    <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-600 ring-1 ring-slate-200">
                      {CATEGORY_META[item.category].shortLabel}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-xs font-medium text-slate-800">
                    {item.draft.specimenIdentification || 'Certificate'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Date: <span className="font-cert-mono">{item.date}</span>
                    {item.draft.caratWt ? ` · ${item.draft.caratWt}` : ''}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onLoadReport(item);
                    onClose();
                  }}
                  className="shrink-0 rounded-md border border-emerald-700 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-700 hover:text-white"
                >
                  Open
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
