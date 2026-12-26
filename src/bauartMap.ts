import Papa from 'papaparse';
import { fetchAsset } from './utils/assets.js';

export const bauartMap: Record<string, string> = {};
export const bauartZlkMap: Record<string, string> = {};
export const bauartDetailsMap: Record<string, { manufacturer: string; date: string; trVersion?: string }> = {};
export const spielMap: Record<string, string> = {};

/** Fill the lookup tables. The tools stay usable without names if this fails. */
export async function loadBauartMap(): Promise<void> {
  let text: string;
  try {
    const res = await fetchAsset('ptb.csv');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    text = await res.text();
  } catch (error) {
    console.warn('Bauartliste konnte nicht geladen werden', error);
    return;
  }
  const parsed = Papa.parse(text, {
    header: true,
    delimiter: ',',
    skipEmptyLines: true,
  });
  for (const row of (parsed.data as Record<string, string>[])) {
    const num = (row['Bauartnummer'] ?? '').trim();
    const spielname = (row['Spielname'] ?? '').trim();
    const bauartname = (row['Bauartname'] ?? '').trim();
    const name = spielname || bauartname;
    if (num && name) {
      bauartMap[num.padStart(3, '0')] = bauartname;
      spielMap[num.padStart(3, '0')] = name;
      bauartDetailsMap[num.padStart(3, '0')] = {
        manufacturer: (row['Zulassungsinhaber'] ?? '').trim(),
        date: (row['Datum'] ?? '').trim(),
        trVersion: (row['TR-Version'] ?? '').trim(),
      };
      const id = (row['ZL-Daten'] ?? '').trim();
      if (/^0x[0-9a-f]{4}$/i.test(id)) bauartZlkMap[num.padStart(3, '0')] = id.slice(2).toUpperCase();
    }
  }
}
