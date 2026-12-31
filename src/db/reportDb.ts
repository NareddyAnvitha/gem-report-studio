import Dexie, { type Table } from 'dexie';
import { DailyCounts, ReportCategory, ReportDraft, TextStyle } from '../types/report';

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

function parseSequence(certNumber: string): number {
  const parts = certNumber.split('-');
  const last = Number(parts[parts.length - 1]);
  return Number.isFinite(last) ? last : 0;
}

export async function getNextSequencesForDate(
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

export async function getTodayCounts(todayDisplayDate: string): Promise<DailyCounts> {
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

export async function saveReportRecord(draft: ReportDraft): Promise<void> {
  const existing = await db.reports
    .where('certificationNumber')
    .equals(draft.certificationNumber)
    .first();

  if (existing?.id !== undefined) {
    await db.reports.update(existing.id, {
      category: draft.category,
      date: draft.date,
      draft,
    });
    return;
  }

  await db.reports.add({
    certificationNumber: draft.certificationNumber,
    category: draft.category,
    date: draft.date,
    createdAt: new Date().toISOString(),
    draft,
  });
}

export async function getRecentReports(limit = 50): Promise<StoredReport[]> {
  return db.reports.orderBy('id').reverse().limit(limit).toArray();
}

export async function loadBrandingSettings(): Promise<BrandingSettings | undefined> {
  return db.branding.get('default');
}

export async function saveBrandingSettings(
  settings: Omit<BrandingSettings, 'id'>,
): Promise<void> {
  await db.branding.put({
    id: 'default',
    ...settings,
  });
}
