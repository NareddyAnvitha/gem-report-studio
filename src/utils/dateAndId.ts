import { CATEGORY_META, ReportCategory } from '../types/report';

export function getTodayDisplayDate(now = new Date()): string {
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  return `${day}-${month}-${year}`;
}

export function getCompactDate(now = new Date()): string {
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  return `${year}${month}${day}`;
}

export function formatCertNumber(
  category: ReportCategory,
  sequenceNumber: number,
  now = new Date(),
): string {
  const prefix = CATEGORY_META[category].prefix;
  const compactDate = getCompactDate(now);
  const seq = String(sequenceNumber).padStart(3, '0');
  return `${prefix}-${compactDate}-${seq}`;
}
