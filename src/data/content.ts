import raw from './raw_extracted.json';
import type { DictTerm, LedLocaleData, Lang, PrlLocale, RebtRule } from '../types';

function normalizeUaTerminology(text: string): string {
  return text.replace(/УЗО/g, 'ПЗВ').replace(/узо/g, 'ПЗВ');
}

function normalizeLedSections(sections: Array<[string, string]>, lang: Lang): Array<[string, string]> {
  if (lang !== 'ua') return sections;
  return sections.map(([title, body]) => [
    normalizeUaTerminology(title),
    normalizeUaTerminology(body),
  ]);
}

export const PRL_DATA: Record<Lang, PrlLocale> = raw.PRL as Record<Lang, PrlLocale>;
export const REBT_RULES: RebtRule[] = raw.rebtRules as RebtRule[];
export const DICT_TERMS: DictTerm[] = raw.terms as DictTerm[];

export const LED_DATA: Record<Lang, LedLocaleData> = {
  ua: {
    ...(raw.LED_UI.ua as LedLocaleData),
    sections: normalizeLedSections((raw.LED_UI.ua as LedLocaleData).sections, 'ua'),
  },
  es: raw.LED_UI.es as LedLocaleData,
  en: raw.LED_UI.en as LedLocaleData,
};

export const PRL_CM = [
  { k: 'le1', d: ['50', '50', '70', '300'] },
  { k: '3', d: ['62', '52', '112', '300'] },
  { k: '6', d: ['62', '53', '112', '300'] },
  { k: '10', d: ['65', '55', '115', '300'] },
  { k: '15', d: ['66', '57', '116', '300'] },
  { k: '20', d: ['72', '60', '122', '300'] },
  { k: '30', d: ['82', '66', '132', '300'] },
  { k: '45', d: ['98', '73', '148', '300'] },
  { k: '66', d: ['120', '85', '170', '300'] },
  { k: '110', d: ['160', '100', '210', '500'] },
  { k: '132', d: ['180', '110', '330', '500'] },
  { k: '220', d: ['260', '160', '410', '500'] },
  { k: '380', d: ['390', '250', '540', '700'] },
] as const;

export const PRL_GLOVES = [
  ['00', '500 V', '750 V'],
  ['0', '1000 V', '1500 V'],
  ['1', '7500 V', '11 250 V'],
  ['2', '17 000 V', '25 500 V'],
  ['3', '26 500 V', '39 750 V'],
  ['4', '36 000 V', '54 000 V'],
] as const;
