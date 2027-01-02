export type Lang = 'ua' | 'es' | 'en';

export type ScreenId =
  | 'home'
  | 'sim'
  | 'calc'
  | 'rebt'
  | 'dict'
  | 'led'
  | 'builder'
  | 'earth'
  | 'safety'
  | 'ev'
  | 'feedback';

export interface LocalizedText {
  ua: string;
  es: string;
  en: string;
}

export interface DictTerm {
  ua: string;
  es: string;
  en: string;
  info: LocalizedText;
}

export interface RebtRule {
  code: string;
  title: LocalizedText;
  body: LocalizedText;
}

export interface PrlStep {
  tag: string;
  title: string;
  points: string[];
}

export interface PrlPasItem {
  title: string;
  points: string[];
}

export interface PrlLocale {
  back: string;
  badge: string;
  title: string;
  lead: string;
  goldTitle: string;
  goldSub: string;
  goldIntro: string;
  reset: string;
  progress: string;
  allDone: string;
  steps: PrlStep[];
  epiTitle: string;
  epiSub: string;
  epi: Array<{ title: string; points: string[] }>;
  gloveCaption: string;
  gloveHead: string[];
  gloveNote: string;
  distTitle: string;
  distSub: string;
  live: string[];
  bansTitle: string;
  bans: string[];
  distCaption: string;
  distHead: string[];
  uLe1: string;
  kv: string;
  distLegend: string;
  pasTitle: string;
  pasSub: string;
  sosTitle: string;
  sosLead: string;
  call: string;
  callHint: string;
  pas: PrlPasItem[];
  foot: string;
}

export interface LedLocaleData {
  back: string;
  title: string;
  calcTitle: string;
  lLen: string;
  lWm: string;
  lVolt: string;
  lCable: string;
  lSec: string;
  rTotal: string;
  rDriver: string;
  rCur: string;
  rDrop: string;
  ok: string;
  warn: string;
  sections: Array<[string, string]>;
}
