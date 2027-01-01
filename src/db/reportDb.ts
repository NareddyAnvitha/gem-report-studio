import Dexie, { type Table } from 'dexie';
import { DailyCounts, ReportCategory, ReportDraft, TextStyle } from '../types/report';
import { formatCertNumber } from '../utils/dateAndId';

export interface StoredReport {
  id?: number;
  certificationNumber: string;
  category: ReportCategory;
  date: string;
  createdAt: string;
  draft: ReportDraft;
}

export interface BrandingSettings {
  id: 'default';
  labName: string;
  labEstd: string;
  labPhone: string;
  footerLine1: string;
  footerLine2: string;
  hologramUrl: string | null;
  headerStyle: TextStyle;
  identificationStyle: TextStyle;
}

export interface SyncStatePayload {
  mode: 'shared' | 'local';
  counts: DailyCounts;
  nextSequences: Record<ReportCategory, number>;
  branding: BrandingSettings | null;
  recentReports: StoredReport[];
}

class GemReportDatabase extends Dexie {
  reports!: Table<StoredReport, number>;
  branding!: Table<BrandingSettings, string>;

  constructor() {
    super('GemReportStudioDB');
    this.version(1).stores({
      reports: '++id, &certificationNumber, category, date, createdAt',
      branding: 'id',
    });
  }
}

export const db = new GemReportDatabase();

const SERVER_URL_KEY = 'gem_shared_server_url';

export function getDefaultServerUrl(): string {
  const saved = localStorage.getItem(SERVER_URL_KEY);
  if (saved) return saved.replace(/\/+$/, '');
  if (
    typeof window !== 'undefined' &&
    window.location.protocol.startsWith('http') &&
    window.location.port !== '5173'
  ) {
    return window.location.origin;
  }
  return 'http://localhost:3001';
}

export function setServerUrl(url: string): string {
  const cleaned = url.trim().replace(/\/+$/, '');
  if (cleaned) {
    localStorage.setItem(SERVER_URL_KEY, cleaned);
  } else {
    localStorage.removeItem(SERVER_URL_KEY);
  }
  return getDefaultServerUrl();
}

function parseSequence(certNumber: string): number {
  const parts = certNumber.split('-');
  const last = Number(parts[parts.length - 1]);
  return Number.isFinite(last) ? last : 0;
}

async function getLocalNextSequencesForDate(
  todayDisplayDate: string,
): Promise<Record<ReportCategory, number>> {
  const todaysReports = await db.reports.where('date').equals(todayDisplayDate).toArray();

  const maxSeq: Record<ReportCategory, number> = {
    diamond: 0,
    gemstone: 0,
    jewelry: 0,
  };

  for (const record of todaysReports) {
    const seq = parseSequence(record.certificationNumber);
    if (seq > maxSeq[record.category]) {
      maxSeq[record.category] = seq;
    }
  }

  return {
    diamond: maxSeq.diamond + 1,
    gemstone: maxSeq.gemstone + 1,
    jewelry: maxSeq.jewelry + 1,
  };
}

async function getLocalTodayCounts(todayDisplayDate: string): Promise<DailyCounts> {
  const todaysReports = await db.reports.where('date').equals(todayDisplayDate).toArray();

  const counts: DailyCounts = {
    total: todaysReports.length,
    diamond: 0,
    gemstone: 0,
    jewelry: 0,
  };

  for (const record of todaysReports) {
    counts[record.category] += 1;
  }

  return counts;
}

export async function fetchSyncState(
  todayDisplayDate: string,
  serverUrl = getDefaultServerUrl(),
): Promise<SyncStatePayload> {
  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 1800);
    const res = await fetch(
      `${serverUrl}/api/state?date=${encodeURIComponent(todayDisplayDate)}`,
      { signal: controller.signal },
    );
    window.clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      return {
        mode: 'shared',
        counts: data.counts,
        nextSequences: data.nextSequences,
        branding: data.branding ?? null,
        recentReports: data.recentReports ?? [],
      };
    }
  } catch {
    // Fallback to local IndexedDB when shared server is offline
  }

  const [counts, nextSequences, branding, recentReports] = await Promise.all([
    getLocalTodayCounts(todayDisplayDate),
    getLocalNextSequencesForDate(todayDisplayDate),
    db.branding.get('default'),
    db.reports.orderBy('id').reverse().limit(50).toArray(),
  ]);

  return {
    mode: 'local',
    counts,
    nextSequences,
    branding: branding ?? null,
    recentReports,
  };
}

export async function reserveAndSaveReport(
  draft: ReportDraft,
  manualOverride: boolean,
  serverUrl = getDefaultServerUrl(),
): Promise<{
  mode: 'shared' | 'local';
  savedCertNumber: string;
  counts: DailyCounts;
  nextSequences: Record<ReportCategory, number>;
  recentReports: StoredReport[];
}> {
  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${serverUrl}/api/reports/reserve-and-save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ draft, manualOverride }),
      signal: controller.signal,
    });
    window.clearTimeout(timeout);

    if (res.status === 409) {
      const errData = await res.json();
      throw new Error(errData.error || 'Duplicate certification number');
    }

    if (res.ok) {
      const data = await res.json();
      return {
        mode: 'shared',
        savedCertNumber: data.report.certificationNumber,
        counts: data.counts,
        nextSequences: data.nextSequences,
        recentReports: data.recentReports ?? [],
      };
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('already exists')) {
      throw err;
    }
    // Network unreachable -> fall back to local IndexedDB
  }

  const seqs = await getLocalNextSequencesForDate(draft.date);
  let certNo = draft.certificationNumber;

  if (!manualOverride) {
    certNo = formatCertNumber(draft.category, seqs[draft.category]);
  } else {
    const existing = await db.reports.where('certificationNumber').equals(certNo).first();
    if (existing) {
      throw new Error(`Certification number "${certNo}" already exists locally.`);
    }
  }

  const savedDraft: ReportDraft = { ...draft, certificationNumber: certNo };
  await db.reports.add({
    certificationNumber: certNo,
    category: draft.category,
    date: draft.date,
    createdAt: new Date().toISOString(),
    draft: savedDraft,
  });

  const [counts, nextSequences, recentReports] = await Promise.all([
    getLocalTodayCounts(draft.date),
    getLocalNextSequencesForDate(draft.date),
    db.reports.orderBy('id').reverse().limit(50).toArray(),
  ]);

  return {
    mode: 'local',
    savedCertNumber: certNo,
    counts,
    nextSequences,
    recentReports,
  };
}

export async function saveBrandingSettings(
  settings: Omit<BrandingSettings, 'id'>,
  serverUrl = getDefaultServerUrl(),
): Promise<void> {
  await db.branding.put({ id: 'default', ...settings });

  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 1800);
    await fetch(`${serverUrl}/api/branding`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
      signal: controller.signal,
    });
    window.clearTimeout(timeout);
  } catch {
    // Local copy is already saved in IndexedDB
  }
}
