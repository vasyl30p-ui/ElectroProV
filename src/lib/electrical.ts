import type { Lang } from '../types';

export const CABLE_SIZES = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95] as const;

export const CONDUCTOR_TEMP_PRESETS = {
  pvc70: { rho: 0.021, label: '70 °C (PVC / H07Z1-K)' },
  xlpe90: { rho: 0.0225, label: '90 °C (XLPE / RZ1-K)' },
  ref20: { rho: 0.0175, label: '20 °C (ref.)' },
} as const;

export type ConductorTempKey = keyof typeof CONDUCTOR_TEMP_PRESETS;
export type ConductorMaterial = 'Cu' | 'Al';
export type BreakerCurve = 'B' | 'C' | 'D';
export type SystemSupplyKey = '230-1' | '400-3';
export type EarthSystem = 'TN' | 'TT' | 'IT';
export type InstallMethodKey = 'B1' | 'B2' | 'C' | 'E';
export type GoverningCriterion = 'ampacity' | 'derating' | 'voltage-drop' | 'di-min' | 'rebt-min' | 'al-min';
export type RcdTypeKey = 'AC' | 'A' | 'F' | 'B' | 'S';
export type GridPresetKey = 'near' | 'urban' | 'rural';

export const GRID_IMPEDANCE_PRESETS: Record<GridPresetKey, number> = {
  near: 0.15,
  urban: 0.35,
  rural: 0.85,
};

export const BREAKER_CURVE_MULTIPLIER: Record<BreakerCurve, number> = {
  B: 5,
  C: 10,
  D: 20,
};

export interface BreakerOption {
  rating: number | null;
  label: string;
}

export interface CableSizingInput {
  powerW: number;
  lengthM: number;
  supply: SystemSupplyKey;
  powerFactor: number;
  maxDropPercent: 1 | 3 | 5;
  tempMode: ConductorTempKey;
  material?: ConductorMaterial;
  curve?: BreakerCurve;
  sourceImpedanceOhm?: number;
  upstreamDropPercent?: number;
  installMethod?: InstallMethodKey;
  ambientTempC?: number;
  groupedCircuits?: number;
}

export interface CableSizingResult {
  valid: boolean;
  reason:
    | null
    | 'invalid-power'
    | 'invalid-length'
    | 'invalid-pf'
    | 'drop-limit-unachievable'
    | 'outside-automatic-selection';
  currentA: number;
  cableMm2: number | null;
  breaker: BreakerOption | null;
  dropV: number;
  dropPercent: number;
  tubeMm: number | null;
  isMainFeeder: boolean;
  phase: 1 | 3;
  voltageV: 230 | 400;
  maxDropPercent: 1 | 3 | 5;
  rho: number;
  material: ConductorMaterial;
  curve: BreakerCurve;
  sourceImpedanceOhm: number;
  upstreamDropPercent: number;
  totalCascadeDropPercent: number;
  cascadeLimitPercent: number;
  cascadeOk: boolean;
  // Engineering chain: Ib <= In <= Iz
  baseAmpacityA: number;
  deratedAmpacityA: number;
  tempFactor: number;
  groupFactor: number;
  methodFactor: number;
  combinedFactor: number;
  governing: GoverningCriterion;
  cableDesignation: string;
  estimatedIccA: number;
  originIccA: number;
  loopImpedanceZsOhm: number;
  maxZsOhm: number;
  magneticTripAmps: number;
  magneticTripOk: boolean;
  recommendedIcnKa: 6 | 10;
  thermalShortCircuitOk: boolean;
  coordinationOk: boolean;
}

const TUBE_SIZES: Record<number, number> = {
  1.5: 16,
  2.5: 20,
  4: 20,
  6: 25,
  10: 32,
  16: 40,
  25: 50,
  35: 50,
  50: 63,
  70: 63,
  95: 75,
};

const BREAKER_RATINGS = [10, 16, 20, 25, 32, 40, 50, 63] as const;

// Base Cu ampacity (A) in conduit (UNE-HD 60364-5-52 / REBT ITC-BT-19, Method B1, PVC 70°C at 30°C ambient)
const BASE_AMPACITY_B1_PVC: Record<number, number> = {
  1.5: 14.5,
  2.5: 20,
  4: 26,
  6: 34,
  10: 46,
  16: 61,
  25: 80,
  35: 99,
  50: 119,
  70: 151,
  95: 182,
};

// Aluminum ampacity multiplier vs copper (~0.78)
const MATERIAL_AMPACITY_FACTOR: Record<ConductorMaterial, number> = {
  Cu: 1.0,
  Al: 0.78,
};

// Resistivity ratio vs copper (Al ≈ 1.62 × Cu at operating temp)
const MATERIAL_RHO_FACTOR: Record<ConductorMaterial, number> = {
  Cu: 1.0,
  Al: 1.62,
};

// Adiabatic k factor (UNE-HD 60364-4-43)
const ADIABATIC_K: Record<ConductorMaterial, { pvc: number; xlpe: number }> = {
  Cu: { pvc: 115, xlpe: 143 },
  Al: { pvc: 76, xlpe: 94 },
};

// Base Cu ampacity boost for XLPE/EPR 90°C insulation vs PVC 70°C
const INSULATION_AMPACITY_FACTOR: Record<ConductorTempKey, number> = {
  pvc70: 1.0,
  xlpe90: 1.24,
  ref20: 1.0,
};

// Installation method multipliers relative to Method B1 (single-core in wall conduit)
export const INSTALL_METHOD_FACTOR: Record<InstallMethodKey, number> = {
  B1: 1.0,
  B2: 0.9,
  C: 1.12,
  E: 1.22,
};

// Ambient temperature derating factors (UNE-HD 60364-5-52 Table B.52.14, PVC 70°C ref 30°C)
export function ambientTempFactor(ambientC: number, tempMode: ConductorTempKey): number {
  const pvcTable: Array<[number, number]> = [
    [25, 1.03],
    [30, 1.0],
    [35, 0.94],
    [40, 0.87],
    [45, 0.79],
    [50, 0.71],
  ];
  const xlpeTable: Array<[number, number]> = [
    [25, 1.04],
    [30, 1.0],
    [35, 0.96],
    [40, 0.91],
    [45, 0.87],
    [50, 0.82],
  ];
  const table = tempMode === 'xlpe90' ? xlpeTable : pvcTable;
  for (const [deg, k] of table) {
    if (ambientC <= deg) return k;
  }
  return table[table.length - 1][1];
}

// Grouping correction factor (circuits bunched in same conduit/tray, Table B.52.17)
export function groupingFactor(circuits: number): number {
  if (circuits <= 1) return 1.0;
  if (circuits === 2) return 0.8;
  if (circuits === 3) return 0.7;
  if (circuits === 4) return 0.65;
  return 0.6;
}

export function breakerForCurrent(
  currentA: number,
  lang: Lang = 'ua',
  curve: BreakerCurve = 'C'
): BreakerOption {
  for (const rating of BREAKER_RATINGS) {
    if (currentA <= rating) {
      return { rating, label: `${curve}${rating} (${rating} A)` };
    }
  }
  const outLabel =
    lang === 'es'
      ? 'Fuera de selección estándar (>63 A)'
      : lang === 'en'
        ? 'Outside standard selection (>63 A)'
        : 'Поза стандартним підбором (>63 A)';
  return { rating: null, label: outLabel };
}

export function tubeDiameterForSection(sectionMm2: number, isMainFeeder: boolean): number {
  const base = TUBE_SIZES[sectionMm2] ?? 75;
  return isMainFeeder ? Math.max(32, base) : base;
}

export function calculateCableSizing(input: CableSizingInput, lang: Lang = 'ua'): CableSizingResult {
  const voltageV: 230 | 400 = input.supply === '400-3' ? 400 : 230;
  const phase: 1 | 3 = input.supply === '400-3' ? 3 : 1;
  const material: ConductorMaterial = input.material ?? 'Cu';
  const curve: BreakerCurve = input.curve ?? 'C';
  const sourceImpedanceOhm =
    Number.isFinite(input.sourceImpedanceOhm) && (input.sourceImpedanceOhm ?? 0) > 0
      ? Math.max(0.05, Math.min(5, input.sourceImpedanceOhm as number))
      : GRID_IMPEDANCE_PRESETS.urban;
  const upstreamDropPercent =
    Number.isFinite(input.upstreamDropPercent) && (input.upstreamDropPercent ?? 0) >= 0
      ? Math.min(5, input.upstreamDropPercent as number)
      : 0;
  const baseRho = CONDUCTOR_TEMP_PRESETS[input.tempMode]?.rho ?? CONDUCTOR_TEMP_PRESETS.pvc70.rho;
  const rho = Number((baseRho * MATERIAL_RHO_FACTOR[material]).toFixed(4));
  const installMethod: InstallMethodKey = input.installMethod ?? 'B1';
  const ambientTempC = input.ambientTempC ?? 30;
  const groupedCircuits = input.groupedCircuits ?? 1;

  const tempFactor = ambientTempFactor(ambientTempC, input.tempMode);
  const groupFactor = groupingFactor(groupedCircuits);
  const methodFactor =
    (INSTALL_METHOD_FACTOR[installMethod] ?? 1.0) * INSULATION_AMPACITY_FACTOR[input.tempMode];
  const matFactor = MATERIAL_AMPACITY_FACTOR[material];
  const combinedFactor = tempFactor * groupFactor * methodFactor * matFactor;

  const cascadeLimitPercent =
    upstreamDropPercent > 0
      ? input.maxDropPercent === 1
        ? 1
        : input.maxDropPercent === 3
          ? 4.5
          : 6.5
      : input.maxDropPercent;

  const base: CableSizingResult = {
    valid: false,
    reason: null,
    currentA: 0,
    cableMm2: null,
    breaker: null,
    dropV: 0,
    dropPercent: 0,
    tubeMm: null,
    isMainFeeder: input.maxDropPercent === 1,
    phase,
    voltageV,
    maxDropPercent: input.maxDropPercent,
    rho,
    material,
    curve,
    sourceImpedanceOhm,
    upstreamDropPercent,
    totalCascadeDropPercent: upstreamDropPercent,
    cascadeLimitPercent,
    cascadeOk: true,
    baseAmpacityA: 0,
    deratedAmpacityA: 0,
    tempFactor,
    groupFactor,
    methodFactor: methodFactor * matFactor,
    combinedFactor,
    governing: 'ampacity',
    cableDesignation: '—',
    estimatedIccA: 0,
    originIccA: 0,
    loopImpedanceZsOhm: 0,
    maxZsOhm: 0,
    magneticTripAmps: 0,
    magneticTripOk: false,
    recommendedIcnKa: 6,
    thermalShortCircuitOk: true,
    coordinationOk: false,
  };

  if (!Number.isFinite(input.powerW) || input.powerW <= 0 || input.powerW > 100000) {
    return { ...base, reason: 'invalid-power' };
  }
  if (!Number.isFinite(input.lengthM) || input.lengthM < 0.1 || input.lengthM > 500) {
    return { ...base, reason: 'invalid-length' };
  }
  if (!Number.isFinite(input.powerFactor) || input.powerFactor < 0.5 || input.powerFactor > 1) {
    return { ...base, reason: 'invalid-pf' };
  }

  const currentA =
    phase === 3
      ? input.powerW / (voltageV * Math.sqrt(3) * input.powerFactor)
      : input.powerW / (voltageV * input.powerFactor);

  const breaker = breakerForCurrent(currentA, lang, curve);
  const requiredIn = breaker.rating ?? currentA;

  // Step 1: Standard REBT circuit minimum section matching breaker
  let rebtMinSection = 1.5;
  if (requiredIn <= 10) rebtMinSection = 1.5;
  else if (requiredIn <= 16) rebtMinSection = 2.5;
  else if (requiredIn <= 20) rebtMinSection = 4;
  else if (requiredIn <= 25) rebtMinSection = 6;
  else if (requiredIn <= 40) rebtMinSection = 10;
  else if (requiredIn <= 50) rebtMinSection = 16;
  else if (requiredIn <= 63) rebtMinSection = 25;
  else rebtMinSection = 35;

  let governing: GoverningCriterion = 'rebt-min';
  let minSection = rebtMinSection;

  // Step 2: Spanish REBT ITC-BT-15 minimum DI section (6 mm² Cu / 16 mm² Al)
  if (input.maxDropPercent === 1 && minSection < 6) {
    minSection = 6;
    governing = 'di-min';
  }
  // Typical minimum aluminum power conductor cross-section (16 mm²)
  if (material === 'Al' && minSection < 16) {
    minSection = 16;
    governing = 'al-min';
  }

  // Step 3: Enforce Iz >= In with installation method, ambient temp, material & grouping derating
  const thermalSection =
    CABLE_SIZES.find((s) => BASE_AMPACITY_B1_PVC[s] * combinedFactor >= requiredIn) ??
    CABLE_SIZES[CABLE_SIZES.length - 1];

  if (thermalSection > minSection) {
    minSection = thermalSection;
    governing = combinedFactor < 0.99 ? 'derating' : 'ampacity';
  }

  // Step 4: Enforce voltage drop limit (ΔU <= maxDropPercent)
  let selected: number = CABLE_SIZES[CABLE_SIZES.length - 1];
  let dropV = 0;
  let dropPercent = 0;

  for (const section of CABLE_SIZES) {
    if (section < minSection) continue;
    dropV =
      phase === 3
        ? (Math.sqrt(3) * input.lengthM * currentA * rho) / section
        : (2 * input.lengthM * currentA * rho) / section;
    dropPercent = (dropV / voltageV) * 100;
    selected = section;
    if (dropPercent <= input.maxDropPercent) break;
  }

  if (selected > minSection) {
    governing = 'voltage-drop';
  }

  const baseAmpacityA = BASE_AMPACITY_B1_PVC[selected] ?? 0;
  const deratedAmpacityA = baseAmpacityA * combinedFactor;
  const coordinationOk =
    currentA <= requiredIn && (breaker.rating ? deratedAmpacityA >= breaker.rating : deratedAmpacityA >= currentA);

  const tubeMm = tubeDiameterForSection(selected, input.maxDropPercent === 1);

  // Fault-loop & short-circuit check (ITC-BT-24, worst-case L-N / L-PE loop at 230 V with c_min = 0.8)
  const faultVoltageV = 230;
  const hotFactor = input.tempMode === 'xlpe90' ? 1.25 : 1.2;
  const rLoopOhm = (2 * input.lengthM * rho * hotFactor) / selected;
  const loopImpedanceZsOhm = sourceImpedanceOhm + rLoopOhm;
  const estimatedIccA = (0.8 * faultVoltageV) / loopImpedanceZsOhm;
  const originIccA = faultVoltageV / sourceImpedanceOhm;
  const recommendedIcnKa: 6 | 10 = originIccA > 5500 ? 10 : 6;

  const magneticTripAmps = requiredIn * BREAKER_CURVE_MULTIPLIER[curve];
  const maxZsOhm = (0.8 * faultVoltageV) / magneticTripAmps;
  const magneticTripOk = estimatedIccA >= magneticTripAmps && loopImpedanceZsOhm <= maxZsOhm;

  // Adiabatic thermal withstand check (t = 0.1 s magnetic clearing): k^2 * S^2 >= I^2 * t
  const k = input.tempMode === 'xlpe90' ? ADIABATIC_K[material].xlpe : ADIABATIC_K[material].pvc;
  const maxEnergy = k * k * selected * selected;
  const faultEnergy = estimatedIccA * estimatedIccA * 0.1;
  const thermalShortCircuitOk = maxEnergy >= faultEnergy;

  const totalCascadeDropPercent = upstreamDropPercent + dropPercent;
  const cascadeOk = totalCascadeDropPercent <= cascadeLimitPercent;

  const cableFamily =
    material === 'Al'
      ? 'RV-K / AL XZ1'
      : installMethod === 'E' || input.tempMode === 'xlpe90' || input.maxDropPercent === 1
        ? 'RZ1-K'
        : 'H07Z1-K';
  const cores = phase === 3 ? '5G' : '3G';
  const cableDesignation = `${cores}${selected} ${cableFamily}`;

  const extra = {
    currentA,
    cableMm2: selected,
    breaker,
    dropV,
    dropPercent,
    tubeMm,
    baseAmpacityA,
    deratedAmpacityA,
    governing,
    cableDesignation,
    estimatedIccA,
    originIccA,
    loopImpedanceZsOhm,
    maxZsOhm,
    magneticTripAmps,
    magneticTripOk,
    recommendedIcnKa,
    thermalShortCircuitOk,
    totalCascadeDropPercent,
    cascadeLimitPercent,
    cascadeOk,
    coordinationOk,
  };

  if (selected === CABLE_SIZES[CABLE_SIZES.length - 1] && dropPercent > input.maxDropPercent) {
    return { ...base, ...extra, valid: false, reason: 'drop-limit-unachievable' };
  }

  if (!breaker.rating || currentA > 63) {
    return { ...base, ...extra, valid: false, reason: 'outside-automatic-selection' };
  }

  return { ...base, ...extra, valid: true, reason: null };
}

export interface LedSizingInput {
  lengthM: number;
  powerPerM: number;
  voltageV: number;
  cableLengthM: number;
  cableSectionMm2: number;
}

export interface LedSizingResult {
  valid: boolean;
  reason: null | 'invalid-length' | 'invalid-power' | 'invalid-cable' | 'load-too-large';
  totalW: number;
  driverW: number;
  recommendedDriverW: number;
  currentA: number;
  dropV: number;
  dropPercent: number;
  voltageV: number;
  isMains: boolean;
}

const STANDARD_DRIVERS_W = [30, 60, 100, 150, 200, 250, 300, 400, 500, 600];

export function calculateLedSizing(input: LedSizingInput): LedSizingResult {
  const isMains = input.voltageV >= 230;
  const empty = {
    valid: false,
    totalW: 0,
    driverW: 0,
    recommendedDriverW: 0,
    currentA: 0,
    dropV: 0,
    dropPercent: 0,
    voltageV: input.voltageV,
    isMains,
  };

  if (!Number.isFinite(input.lengthM) || input.lengthM < 0.1 || input.lengthM > 100) {
    return { ...empty, reason: 'invalid-length' };
  }
  if (!Number.isFinite(input.powerPerM) || input.powerPerM < 0.1 || input.powerPerM > 100) {
    return { ...empty, reason: 'invalid-power' };
  }
  if (!Number.isFinite(input.cableLengthM) || input.cableLengthM < 0 || input.cableLengthM > 500) {
    return { ...empty, reason: 'invalid-cable' };
  }
  if (!Number.isFinite(input.cableSectionMm2) || input.cableSectionMm2 < 0.5 || input.cableSectionMm2 > 16) {
    return { ...empty, reason: 'invalid-cable' };
  }

  const totalW = input.lengthM * input.powerPerM;
  if (!Number.isFinite(totalW) || totalW > 10000) {
    return { ...empty, reason: 'load-too-large' };
  }

  const driverW = isMains ? 0 : totalW * 1.3;
  const recommendedDriverW = isMains
    ? 0
    : STANDARD_DRIVERS_W.find((w) => w >= driverW) ?? Math.ceil(driverW / 100) * 100;

  const currentA = input.voltageV > 0 ? totalW / input.voltageV : 0;
  let dropV = 0;
  let dropPercent = 0;

  if (!isMains) {
    dropV = (currentA * 2 * input.cableLengthM * 0.0175) / input.cableSectionMm2;
    dropPercent = (dropV / input.voltageV) * 100;
  }

  return {
    valid: true,
    reason: null,
    totalW,
    driverW,
    recommendedDriverW,
    currentA,
    dropV,
    dropPercent,
    voltageV: input.voltageV,
    isMains,
  };
}

export function recommendLedCableMm2(
  currentA: number,
  voltageV: number,
  cableLengthM: number = 3
): { sectionMm2: number; dropPercent: number; multiFeedRecommended: boolean } {
  if (voltageV >= 230) {
    return { sectionMm2: 1.5, dropPercent: 0, multiFeedRecommended: false };
  }

  const candidates = [0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10, 16];
  const ampLimits: Record<number, number> = {
    0.5: 3,
    0.75: 6,
    1: 10,
    1.5: 13.5,
    2.5: 18,
    4: 24,
    6: 31,
    10: 42,
    16: 56,
  };

  for (const s of candidates) {
    if (currentA > ampLimits[s]) continue;
    const dropV = (currentA * 2 * cableLengthM * 0.0175) / s;
    const dropPercent = (dropV / voltageV) * 100;
    if (dropPercent <= 5) {
      return { sectionMm2: s, dropPercent, multiFeedRecommended: false };
    }
  }

  const maxS = 16;
  const dropV = (currentA * 2 * cableLengthM * 0.0175) / maxS;
  const dropPercent = (dropV / voltageV) * 100;
  return { sectionMm2: maxS, dropPercent, multiFeedRecommended: true };
}

export interface EarthCalcInput {
  phaseSection: number;
  system: EarthSystem;
  measuredOhm: number | null;
  wet: boolean;
  rcdMa: 30 | 100 | 300;
}

export interface EarthCalcResult {
  valid: boolean;
  invalidOhm: boolean;
  system: EarthSystem;
  phaseSection: number;
  cpcSection: number;
  mainBondSection: number;
  supplementaryBondUnprotected: number;
  supplementaryBondProtected: number;
  touchVoltageV: 24 | 50;
  rcdA: number;
  maxEarthOhm: number;
  earthComplies: boolean | null;
  imdRequired: boolean;
}

export function calculateEarthSizing(input: EarthCalcInput): EarthCalcResult {
  const phaseSection = Math.max(1.5, Math.min(95, input.phaseSection));

  let cpcSection: number;
  if (phaseSection <= 16) cpcSection = phaseSection;
  else if (phaseSection <= 35) cpcSection = 16;
  else cpcSection = Math.ceil(phaseSection / 2);

  // Main equipotential bonding (ITC-BT-18/26): half of largest PE, min 6 mm², max 25 mm² Cu,
  // snapped up to the next standard copper cross-section.
  const rawMainBond = Math.min(25, Math.max(6, cpcSection / 2));
  const mainBondSection =
    [6, 10, 16, 25].find((size) => size >= rawMainBond) ?? 25;

  const touchVoltageV: 24 | 50 = input.wet ? 24 : 50;
  const rcdA = input.rcdMa / 1000;
  const maxEarthOhm = touchVoltageV / rcdA;

  let invalidOhm = false;
  let earthComplies: boolean | null = null;

  if (input.measuredOhm !== null) {
    if (!Number.isFinite(input.measuredOhm) || input.measuredOhm < 0 || input.measuredOhm > 10000) {
      invalidOhm = true;
    } else if (input.system === 'TT' && input.measuredOhm > 0) {
      earthComplies = input.measuredOhm <= maxEarthOhm;
    }
  }

  return {
    valid: !invalidOhm,
    invalidOhm,
    system: input.system,
    phaseSection,
    cpcSection,
    mainBondSection,
    supplementaryBondUnprotected: 4,
    supplementaryBondProtected: 2.5,
    touchVoltageV,
    rcdA,
    maxEarthOhm,
    earthComplies,
    imdRequired: input.system === 'IT',
  };
}

export function ampacityHintForSection(mm2: number): number | null {
  return BASE_AMPACITY_B1_PVC[mm2] ?? null;
}

export interface RcdTypeInfo {
  type: RcdTypeKey;
  wave: string;
  title: Record<Lang, string>;
  loads: Record<Lang, string>;
  note: Record<Lang, string>;
}

export const RCD_TYPES_GUIDE: RcdTypeInfo[] = [
  {
    type: 'AC',
    wave: '~ AC',
    title: {
      ua: 'Клас AC (змінний)',
      es: 'Clase AC (alterna)',
      en: 'Type AC (sinusoidal)',
    },
    loads: {
      ua: 'Тільки прості резистивні навантаження: звичайне світло, ТЕН без інвертора.',
      es: 'Solo cargas resistivas simples: iluminación básica o termo sin electrónica.',
      en: 'Simple resistive loads only: basic lighting or non-electronic heaters.',
    },
    note: {
      ua: 'Може «осліпнути» від пульсуючої DC-складової інверторів.',
      es: 'Puede cegarse ante componentes continuas pulsantes de equipos electrónicos.',
      en: 'Can be blinded by pulsating DC leakage from electronics.',
    },
  },
  {
    type: 'A',
    wave: '~ AC + ⎍ DC',
    title: {
      ua: 'Клас A (стандарт сьогодення)',
      es: 'Clase A (estándar actual)',
      en: 'Type A (modern standard)',
    },
    loads: {
      ua: 'Індукційні плити, пралки, посудомийки, LED-драйвери, ТВ, ПК, прості Wallbox (+6 mA DC).',
      es: 'Inducción, lavadora, lavavajillas, drivers LED, TV, PC y Wallbox (+6 mA DC).',
      en: 'Induction hobs, washers, LED drivers, IT loads and Wallbox (+6 mA DC).',
    },
    note: {
      ua: 'Оптимальний вибір для сучасних квартир та приватних будинків.',
      es: 'Elección recomendada para viviendas modernas y reformas.',
      en: 'Recommended baseline for modern residential installations.',
    },
  },
  {
    type: 'F',
    wave: '~ AC + ⎍ + 1 kHz',
    title: {
      ua: 'Клас F (високочастотні)',
      es: 'Clase F (alta frecuencia)',
      en: 'Type F (mixed freq.)',
    },
    loads: {
      ua: 'Інверторні кондиціонери, теплові насоси, холодильники класу A+++.',
      es: 'Aire acondicionado inverter, aerotermia y motores monofásicos con variador.',
      en: 'Inverter HVAC, heat pumps and single-phase VFD appliances.',
    },
    note: {
      ua: 'Стійкий до хибних спрацювань і бачить витоки до 1 кГц.',
      es: 'Superinmunizado frente a disparos intempestivos hasta 1 kHz.',
      en: 'Enhanced immunity and trips on composite frequencies up to 1 kHz.',
    },
  },
  {
    type: 'B',
    wave: '~ AC + ⎍ + ⎓ DC',
    title: {
      ua: 'Клас B (гладкий DC)',
      es: 'Clase B (continua lisa)',
      en: 'Type B (smooth DC)',
    },
    loads: {
      ua: '3-фазні EV-зарядки без вбудованого датчика 6 mA DC, СЕС, частотні перетворювачі.',
      es: 'Cargadores EV sin protección 6 mA DC, fotovoltaica y variadores trifásicos.',
      en: 'EV chargers without built-in 6 mA DC detection, PV inverters and 3-phase VFDs.',
    },
    note: {
      ua: 'Замінює комбінацію Type A + RCM 6 mA DC, але дорожчий.',
      es: 'Sustituye al conjunto Clase A + detector 6 mA DC.',
      en: 'Replaces Type A + external 6 mA DC residual current monitor.',
    },
  },
  {
    type: 'S',
    wave: '⏱ S (300 mA)',
    title: {
      ua: 'Клас S (селективний)',
      es: 'Clase S (selectivo)',
      en: 'Type S (selective)',
    },
    loads: {
      ua: 'Ввідний/проміжний диференціал (100–300 mA) перед груповими ПЗВ 30 mA.',
      es: 'Diferencial de cabecera (100–300 mA) aguas arriba de los ID de 30 mA.',
      en: 'Upstream main RCD (100–300 mA) providing time selectivity over 30 mA RCDs.',
    },
    note: {
      ua: 'Затримка спрацювання гарантує, що спочатку вимкнеться лише проблемна група.',
      es: 'Su retardo asegura que dispare primero el diferencial del circuito afectado.',
      en: 'Built-in delay ensures only the faulted downstream group disconnects.',
    },
  },
];

export interface PhaseBalanceInput {
  l1Watts: number;
  l2Watts: number;
  l3Watts: number;
  simultaneity: number; // 0.3..1.0
  powerFactor: number; // 0.7..1.0
}

export interface PhaseBalanceResult {
  valid: boolean;
  totalInstalledW: number;
  designDemandW: number;
  l1A: number;
  l2A: number;
  l3A: number;
  avgA: number;
  maxPhaseA: number;
  unbalancePercent: number;
  neutralA: number;
  recommendedMainInA: number;
  status: 'balanced' | 'warning' | 'critical';
}

export function calculatePhaseBalance(input: PhaseBalanceInput): PhaseBalanceResult {
  const valid =
    Number.isFinite(input.l1Watts) &&
    Number.isFinite(input.l2Watts) &&
    Number.isFinite(input.l3Watts) &&
    input.l1Watts >= 0 &&
    input.l2Watts >= 0 &&
    input.l3Watts >= 0 &&
    input.simultaneity >= 0.2 &&
    input.simultaneity <= 1 &&
    input.powerFactor >= 0.5 &&
    input.powerFactor <= 1;

  if (!valid) {
    return {
      valid: false,
      totalInstalledW: 0,
      designDemandW: 0,
      l1A: 0,
      l2A: 0,
      l3A: 0,
      avgA: 0,
      maxPhaseA: 0,
      unbalancePercent: 0,
      neutralA: 0,
      recommendedMainInA: 0,
      status: 'balanced',
    };
  }

  const totalInstalledW = input.l1Watts + input.l2Watts + input.l3Watts;
  const designDemandW = totalInstalledW * input.simultaneity;
  const denom = 230 * input.powerFactor;

  const l1A = (input.l1Watts * input.simultaneity) / denom;
  const l2A = (input.l2Watts * input.simultaneity) / denom;
  const l3A = (input.l3Watts * input.simultaneity) / denom;
  const avgA = (l1A + l2A + l3A) / 3;
  const maxPhaseA = Math.max(l1A, l2A, l3A);
  const unbalancePercent =
    avgA > 0.01 ? ((Math.max(Math.abs(l1A - avgA), Math.abs(l2A - avgA), Math.abs(l3A - avgA)) / avgA) * 100) : 0;

  // Exact vector sum of balanced 120° phase currents for neutral conductor:
  // In = sqrt(I1^2 + I2^2 + I3^2 - I1*I2 - I2*I3 - I3*I1)
  const neutralSq = Math.max(
    0,
    l1A * l1A + l2A * l2A + l3A * l3A - l1A * l2A - l2A * l3A - l3A * l1A
  );
  const neutralA = Math.sqrt(neutralSq);

  const recommendedMainInA =
    [16, 20, 25, 32, 40, 50, 63, 80, 100].find((r) => r >= maxPhaseA) ?? Math.ceil(maxPhaseA / 10) * 10;

  const status: 'balanced' | 'warning' | 'critical' =
    unbalancePercent <= 15 ? 'balanced' : unbalancePercent <= 30 ? 'warning' : 'critical';

  return {
    valid: true,
    totalInstalledW,
    designDemandW,
    l1A,
    l2A,
    l3A,
    avgA,
    maxPhaseA,
    unbalancePercent,
    neutralA,
    recommendedMainInA,
    status,
  };
}

export type EvPowerPreset = 3.7 | 7.4 | 11 | 22;

export interface EvSizingInput {
  powerKw: EvPowerPreset;
  lengthM: number;
  installMethod: InstallMethodKey;
  hasInternalDc6mA: boolean;
}

export interface EvSizingResult {
  powerKw: EvPowerPreset;
  supply: SystemSupplyKey;
  currentA: number;
  cableMm2: number;
  breakerLabel: string;
  tubeMm: number;
  dropPercent: number;
  rcdRecommendation: RcdTypeKey;
  rcdNoteKey: 'typeA6mA' | 'typeB';
  cableDesignation: string;
  valid: boolean;
}

export function calculateEvCharging(input: EvSizingInput, lang: Lang = 'ua'): EvSizingResult {
  const supply: SystemSupplyKey = input.powerKw >= 11 ? '400-3' : '230-1';
  const sizing = calculateCableSizing(
    {
      powerW: input.powerKw * 1000,
      lengthM: input.lengthM,
      supply,
      powerFactor: 0.99,
      maxDropPercent: 5,
      tempMode: 'xlpe90',
      material: 'Cu',
      curve: 'C',
      installMethod: input.installMethod,
      ambientTempC: 30,
      groupedCircuits: 1,
    },
    lang
  );

  // ITC-BT-52 continuous EV charging: minimum typical Cu section >= 6 mm² for 7.4/11/22 kW (or sizing result)
  const cableMm2 = Math.max(input.powerKw >= 7.4 ? 6 : 2.5, sizing.cableMm2 ?? 6);
  const tubeMm = Math.max(32, tubeDiameterForSection(cableMm2, false));
  const cores = supply === '400-3' ? '5G' : '3G';
  const cableDesignation = `${cores}${cableMm2} RZ1-K`;

  return {
    powerKw: input.powerKw,
    supply,
    currentA: sizing.currentA,
    cableMm2,
    breakerLabel: sizing.breaker?.label ?? '—',
    tubeMm,
    dropPercent: sizing.dropPercent,
    rcdRecommendation: input.hasInternalDc6mA ? 'A' : 'B',
    rcdNoteKey: input.hasInternalDc6mA ? 'typeA6mA' : 'typeB',
    cableDesignation,
    valid: sizing.valid && cableMm2 <= 95,
  };
}

