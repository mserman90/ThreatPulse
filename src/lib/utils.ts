import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function virtualizeName(text: string | null | undefined): string {
  if (!text) return 'Bilinmiyor';
  // PII Engelleme: İsim gibi görünen ifadeleri sanallaştır
  let virtualized = text.replace(/[A-ZÇĞİÖŞÜ][a-zçğıöşü]+ [A-ZÇĞİÖŞÜ][a-zçğıöşü]+/g, 'BİREY_X');
  // Özel karakter temizliği
  virtualized = virtualized.replace(/<[^>]*>?/gm, '');
  return virtualized.length > 3 ? virtualized : 'BİREY_X';
}

export function extractContent(text: string | null | undefined): string {
  if (!text) return '';
  return text
    .replace(/<[^>]*>?/gm, ' ')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

/**
 * Calculates Z-Score of the latest value compared to the historical mean.
 */
export function calculateZScore(current: number, historyCountArray: number[]): number {
  if (historyCountArray.length < 3) return 0;
  const mean = historyCountArray.reduce((sum, val) => sum + val, 0) / historyCountArray.length;
  const variance =
    historyCountArray.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / historyCountArray.length;
  const std = Math.sqrt(variance) || 1;
  return (current - mean) / std;
}
