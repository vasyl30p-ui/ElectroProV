import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, AlertTriangle, CheckCircle2, Info, Sliders } from 'lucide-react';
import type { Lang } from '../types';
import { UI } from '../data/uiStrings';
import {
  CONDUCTOR_TEMP_PRESETS,
  GRID_IMPEDANCE_PRESETS,
  calculateCableSizing,
  type BreakerCurve,
  type ConductorMaterial,
  type ConductorTempKey,
  type GoverningCriterion,
  type GridPresetKey,
  type InstallMethodKey,
  type SystemSupplyKey,
} from '../lib/electrical';
import { AnimatedCalcIcon } from './AnimatedIcons';

interface RebtCalculatorProps {
  lang: Lang;
  onBack: () => void;
}

const ENG_TEXT: Record<
  Lang,
  {
    methodLabel: string;
    methods: Record<InstallMethodKey, string>;
    ambientLabel: string;
    groupLabel: string;
    circuitsWord: string;
    chainTitle: string;
    governingLabel: string;
    governingNames: Record<GoverningCriterion, string>;
    cableSpecLabel: string;
    iccLabel: string;
    factorsLabel: string;
    advancedTitle: string;
    materialLabel: string;
    curveLabel: string;
    gridLabel: string;
    gridPresets: Record<GridPresetKey, string>;
    upstreamDropLabel: string;
    cascadeLabel: string;
    faultTitle: string;
    zsLabel: string;
    icnLabel: string;
    adiabaticLabel: string;
    magTripOk: string;
    magTripFail: string;
    okShort: string;
    checkShort: string;
    crossSectionMat: (m: ConductorMaterial) => string;
  }
> = {
  ua: {
    methodLabel: 'Спосіб прокладання (UNE-HD 60364)',
    methods: {
      B1: 'B1 · Жила в гофрі у стіні (×1.00)',
      B2: 'B2 · Багатожильний у трубі (×0.90)',
      C: 'C · Відкрито по стіні (×1.12)',
      E: 'E · На лотку / в повітрі (×1.22)',
    },
    ambientLabel: 'Температура повітря',
    groupLabel: 'Ліній у пучку / гофрі',
    circuitsWord: 'лін.',
    chainTitle: 'Інженерна перевірка захисту (Ib ≤ In ≤ Iz)',
    governingLabel: 'Визначальний критерій вибору',
    governingNames: {
      'rebt-min': 'Мінімум REBT для номіналу автомата',
      'di-min': 'Мінімум REBT ITC-BT-15 для DI (6 мм²)',
      'al-min': 'Мінімум для силового алюмінію (16 мм²)',
      ampacity: 'Допустимий струм кабелю (Iz ≥ In)',
      derating: 'Температурний / груповий коефіцієнт (kt · kg)',
      'voltage-drop': 'Ліміт падіння напруги (ΔU)',
    },
    cableSpecLabel: 'Рекомендоване маркування',
    iccLabel: 'Орієнт. струм КЗ (Icc_min)',
    factorsLabel: 'Поправки (kt · kg · km)',
    advancedTitle: 'Умови прокладання, матеріал і петля КЗ',
    materialLabel: 'Матеріал жили',
    curveLabel: 'Крива автомата',
    gridLabel: 'Джерело (Z0 мережі)',
    gridPresets: {
      near: 'Поруч із ТП (0.15 Ω)',
      urban: 'Міська мережа (0.35 Ω)',
      rural: 'Передмістя / довга лінія (0.85 Ω)',
    },
    upstreamDropLabel: 'Попереднє ΔU (DI/LGA, %)',
    cascadeLabel: 'Каскадне ΔU (DI + коло)',
    faultTitle: 'Перевірка КЗ і петлі фаза–нуль (ITC-BT-24)',
    zsLabel: 'Петля Zs / Zs_max',
    icnLabel: 'Мінімальна Icn автомата',
    adiabaticLabel: 'Термічна стійкість (k²S² ≥ I²t)',
    magTripOk: 'Миттєве відключення ≤0.1 с забезпечено',
    magTripFail: 'Icc замалий для магнітного розчіплювача! Зменш криву (C→B) або збільш переріз.',
    okShort: 'НОРМА',
    checkShort: 'ПЕРЕВІР',
    crossSectionMat: (m) => `Переріз жили ${m}`,
  },
  es: {
    methodLabel: 'Método de instalación (UNE-HD 60364)',
    methods: {
      B1: 'B1 · Unipolar bajo tubo empotrado (×1.00)',
      B2: 'B2 · Multiconductor bajo tubo (×0.90)',
      C: 'C · Sobre superficie / pared (×1.12)',
      E: 'E · Bandeja / al aire (×1.22)',
    },
    ambientLabel: 'Temperatura ambiente',
    groupLabel: 'Circuitos agrupados',
    circuitsWord: 'circ.',
    chainTitle: 'Coordinación eléctrica (Ib ≤ In ≤ Iz)',
    governingLabel: 'Criterio determinante',
    governingNames: {
      'rebt-min': 'Mínimo REBT según calibre PIA',
      'di-min': 'Mínimo REBT ITC-BT-15 para DI (6 mm²)',
      'al-min': 'Sección mínima típica aluminio (16 mm²)',
      ampacity: 'Capacidad de corriente (Iz ≥ In)',
      derating: 'Factores de corrección (kt · kg)',
      'voltage-drop': 'Límite de caída de tensión (ΔU)',
    },
    cableSpecLabel: 'Designación recomendada',
    iccLabel: 'Icc_min final de línea',
    factorsLabel: 'Factores (kt · kg · km)',
    advancedTitle: 'Condiciones de instalación, material y bucle Zs',
    materialLabel: 'Conductor',
    curveLabel: 'Curva PIA',
    gridLabel: 'Red (impedancia Z0)',
    gridPresets: {
      near: 'Cerca de CT (0.15 Ω)',
      urban: 'Red urbana (0.35 Ω)',
      rural: 'Rural / línea larga (0.85 Ω)',
    },
    upstreamDropLabel: 'ΔU aguas arriba (DI, %)',
    cascadeLabel: 'ΔU total en cascada',
    faultTitle: 'Verificación de cortocircuito y bucle (ITC-BT-24)',
    zsLabel: 'Bucle Zs / Zs_max',
    icnLabel: 'Poder de corte Icn',
    adiabaticLabel: 'Térmica adiabática (k²S² ≥ I²t)',
    magTripOk: 'Disparo magnético ≤0.1 s garantizado',
    magTripFail: 'Icc insuficiente para disparo magnético. Cambia curva (C→B) o sube sección.',
    okShort: 'OK',
    checkShort: 'REVISAR',
    crossSectionMat: (m) => `Sección ${m}`,
  },
  en: {
    methodLabel: 'Installation method (UNE-HD 60364)',
    methods: {
      B1: 'B1 · Single-core in wall conduit (×1.00)',
      B2: 'B2 · Multi-core in conduit (×0.90)',
      C: 'C · Clipped direct on wall (×1.12)',
      E: 'E · Free air / cable tray (×1.22)',
    },
    ambientLabel: 'Ambient temperature',
    groupLabel: 'Grouped circuits',
    circuitsWord: 'ckt',
    chainTitle: 'Protection coordination (Ib ≤ In ≤ Iz)',
    governingLabel: 'Governing criterion',
    governingNames: {
      'rebt-min': 'REBT minimum for breaker rating',
      'di-min': 'REBT ITC-BT-15 DI minimum (6 mm²)',
      'al-min': 'Typical aluminum power minimum (16 mm²)',
      ampacity: 'Conductor ampacity (Iz ≥ In)',
      derating: 'Thermal / grouping derating (kt · kg)',
      'voltage-drop': 'Voltage drop limit (ΔU)',
    },
    cableSpecLabel: 'Cable designation',
    iccLabel: 'Est. end-of-line Icc_min',
    factorsLabel: 'Derating (kt · kg · km)',
    advancedTitle: 'Installation conditions, material & fault loop',
    materialLabel: 'Material',
    curveLabel: 'Curve',
    gridLabel: 'Source (Z0 grid)',
    gridPresets: {
      near: 'Near transformer (0.15 Ω)',
      urban: 'Urban grid (0.35 Ω)',
      rural: 'Rural / long feeder (0.85 Ω)',
    },
    upstreamDropLabel: 'Upstream ΔU (DI, %)',
    cascadeLabel: 'Cascade ΔU total',
    faultTitle: 'Short-circuit & fault-loop check (ITC-BT-24)',
    zsLabel: 'Loop Zs / Zs_max',
    icnLabel: 'Min. breaker Icn',
    adiabaticLabel: 'Adiabatic check (k²S² ≥ I²t)',
    magTripOk: 'Instant magnetic trip ≤0.1 s ensured',
    magTripFail: 'Icc below magnetic threshold! Lower curve (C→B) or increase section.',
    okShort: 'OK',
    checkShort: 'CHECK',
    crossSectionMat: (m) => `${m} cross-section`,
  },
};

export function RebtCalculator({ lang, onBack }: RebtCalculatorProps) {
  const t = UI[lang].calc;
  const eng = ENG_TEXT[lang];

  const [powerW, setPowerW] = useState('2500');
  const [lengthM, setLengthM] = useState('20');
  const [lineType, setLineType] = useState<1 | 3 | 5>(5);
  const [supply, setSupply] = useState<SystemSupplyKey>('230-1');
  const [pf, setPf] = useState('0.95');
  const [tempMode, setTempMode] = useState<ConductorTempKey>('pvc70');
  const [material, setMaterial] = useState<ConductorMaterial>('Cu');
  const [curve, setCurve] = useState<BreakerCurve>('C');
  const [gridPreset, setGridPreset] = useState<GridPresetKey>('urban');
  const [upstreamDrop, setUpstreamDrop] = useState('0');
  const [installMethod, setInstallMethod] = useState<InstallMethodKey>('B1');
  const [ambientTempC, setAmbientTempC] = useState<number>(30);
  const [groupedCircuits, setGroupedCircuits] = useState<number>(1);

  const result = useMemo(
    () =>
      calculateCableSizing(
        {
          powerW: parseFloat(powerW),
          lengthM: parseFloat(lengthM),
          supply,
          powerFactor: parseFloat(pf),
          maxDropPercent: lineType,
          tempMode,
          material,
          curve,
          sourceImpedanceOhm: GRID_IMPEDANCE_PRESETS[gridPreset],
          upstreamDropPercent: parseFloat(upstreamDrop) || 0,
          installMethod,
          ambientTempC,
          groupedCircuits,
        },
        lang
      ),
    [
      powerW,
      lengthM,
      supply,
      pf,
      lineType,
      tempMode,
      material,
      curve,
      gridPreset,
      upstreamDrop,
      installMethod,
      ambientTempC,
      groupedCircuits,
      lang,
    ]
  );

  const applyPreset = (p: number, type: 1 | 3 | 5, sup: SystemSupplyKey = '230-1', cos = '1') => {
    setPowerW(String(p));
    setLineType(type);
    setSupply(sup);
    setPf(cos);
  };

  const errorText = useMemo(() => {
    switch (result.reason) {
      case 'invalid-power':
        return t.errPower;
      case 'invalid-length':
        return t.errLength;
      case 'invalid-pf':
        return t.errPf;
      case 'drop-limit-unachievable':
        return t.errDropLimit;
      case 'outside-automatic-selection':
        return t.errOutside;
      default:
        return null;
    }
  }, [result.reason, t]);

  const dropRatio = result.dropPercent > 0 ? Math.min(100, (result.dropPercent / lineType) * 100) : 0;
  const wireRadius = result.cableMm2
    ? Math.max(11, Math.min(38, 8 + Math.sqrt(result.cableMm2) * 3.1))
    : 12;

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-800 bg-[#0f172a] px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-600 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        {UI[lang].backHome}
      </button>

      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/15 text-sky-400">
          <AnimatedCalcIcon className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">{t.title}</h1>
          <p className="text-sm text-slate-400">{t.lead}</p>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => applyPreset(1500, 3, '230-1', '1')}
          className="min-h-[38px] rounded-lg border border-slate-700 bg-[#0f172a] px-3 py-1.5 text-xs font-medium text-sky-300 transition hover:border-sky-400/60 cursor-pointer"
        >
          {t.p1}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(2500, 5, '230-1', '1')}
          className="min-h-[38px] rounded-lg border border-slate-700 bg-[#0f172a] px-3 py-1.5 text-xs font-medium text-sky-300 transition hover:border-sky-400/60 cursor-pointer"
        >
          {t.p2}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(3500, 5, '230-1', '0.95')}
          className="min-h-[38px] rounded-lg border border-slate-700 bg-[#0f172a] px-3 py-1.5 text-xs font-medium text-sky-300 transition hover:border-sky-400/60 cursor-pointer"
        >
          {t.p3}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(9200, 1, '230-1', '1')}
          className="min-h-[38px] rounded-lg border border-slate-700 bg-[#0f172a] px-3 py-1.5 text-xs font-medium text-amber-300 transition hover:border-amber-400/60 cursor-pointer"
        >
          {t.p4}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(15000, 5, '400-3', '0.85')}
          className="min-h-[38px] rounded-lg border border-slate-700 bg-[#0f172a] px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:border-emerald-400/60 cursor-pointer"
        >
          400 V · 15 kW
        </button>
      </div>

      {/* Main split layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Form */}
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-5 lg:col-span-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-slate-300">{t.powerLabel}</span>
              <input
                type="number"
                value={powerW}
                onChange={(e) => setPowerW(e.target.value)}
                min={1}
                max={100000}
                step={50}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 font-mono text-sm text-slate-100 tabular-nums focus:border-sky-400 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-300">{t.lengthLabel}</span>
              <input
                type="number"
                value={lengthM}
                onChange={(e) => setLengthM(e.target.value)}
                min={0.1}
                max={500}
                step={0.5}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 font-mono text-sm text-slate-100 tabular-nums focus:border-sky-400 focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-300">{t.lineTypeLabel}</span>
            <select
              value={lineType}
              onChange={(e) => setLineType(Number(e.target.value) as 1 | 3 | 5)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            >
              <option value={5}>{t.optFuerza}</option>
              <option value={3}>{t.optLuz}</option>
              <option value={1}>{t.optDI}</option>
            </select>
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-slate-300">{t.supplyLabel}</span>
              <select
                value={supply}
                onChange={(e) => setSupply(e.target.value as SystemSupplyKey)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
              >
                <option value="230-1">{t.supply230}</option>
                <option value="400-3">{t.supply400}</option>
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-300">{t.pfLabel}</span>
              <input
                type="number"
                value={pf}
                onChange={(e) => setPf(e.target.value)}
                min={0.5}
                max={1}
                step={0.01}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 font-mono text-sm text-slate-100 tabular-nums focus:border-sky-400 focus:outline-none"
              />
            </label>
          </div>

          {/* Engineering Installation & Derating Controls */}
          <div className="space-y-3 border-t border-slate-800/80 pt-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
              <Sliders className="h-3.5 w-3.5" />
              <span>{eng.advancedTitle}</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs text-slate-400">{eng.methodLabel}</span>
                <select
                  value={installMethod}
                  onChange={(e) => setInstallMethod(e.target.value as InstallMethodKey)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                >
                  {(['B1', 'B2', 'C', 'E'] as InstallMethodKey[]).map((m) => (
                    <option key={m} value={m}>
                      {eng.methods[m]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs text-slate-400">{t.tempLabel}</span>
                <select
                  value={tempMode}
                  onChange={(e) => setTempMode(e.target.value as ConductorTempKey)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                >
                  {Object.entries(CONDUCTOR_TEMP_PRESETS).map(([key, item]) => (
                    <option key={key} value={key}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-slate-400">{eng.ambientLabel}</span>
                <select
                  value={ambientTempC}
                  onChange={(e) => setAmbientTempC(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 font-mono text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                >
                  {[25, 30, 35, 40, 45, 50].map((deg) => (
                    <option key={deg} value={deg}>
                      {deg} °C
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs text-slate-400">{eng.groupLabel}</span>
                <select
                  value={groupedCircuits}
                  onChange={(e) => setGroupedCircuits(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 font-mono text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} {eng.circuitsWord}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Conductor Material, Breaker Curve, Source Impedance & Cascade Drop */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-xs text-slate-400">{eng.materialLabel}</span>
                <div className="mt-1 grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-[#090e17] p-0.5">
                  {(['Cu', 'Al'] as ConductorMaterial[]).map((mat) => (
                    <button
                      key={mat}
                      type="button"
                      onClick={() => setMaterial(mat)}
                      className={`min-h-[32px] rounded-lg font-mono text-xs font-bold transition cursor-pointer ${
                        material === mat
                          ? mat === 'Cu'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-200 text-slate-950'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {mat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400">{eng.curveLabel}</span>
                <div className="mt-1 grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-[#090e17] p-0.5">
                  {(['B', 'C', 'D'] as BreakerCurve[]).map((cv) => (
                    <button
                      key={cv}
                      type="button"
                      onClick={() => setCurve(cv)}
                      className={`min-h-[32px] rounded-lg font-mono text-xs font-bold transition cursor-pointer ${
                        curve === cv
                          ? 'bg-sky-500 text-slate-950'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cv}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs text-slate-400">{eng.gridLabel}</span>
                <select
                  value={gridPreset}
                  onChange={(e) => setGridPreset(e.target.value as GridPresetKey)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                >
                  {(['near', 'urban', 'rural'] as GridPresetKey[]).map((k) => (
                    <option key={k} value={k}>
                      {eng.gridPresets[k]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs text-slate-400">{eng.upstreamDropLabel}</span>
                <input
                  type="number"
                  value={upstreamDrop}
                  onChange={(e) => setUpstreamDrop(e.target.value)}
                  min={0}
                  max={5}
                  step={0.1}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 font-mono text-xs text-slate-100 tabular-nums focus:border-sky-400 focus:outline-none"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sky-500/35 bg-[#0f172a]/90 p-5 lg:col-span-6">
          {/* Ib <= In <= Iz Engineer Verification Chain */}
          {result.currentA > 0 && (
            <div className="rounded-xl border border-slate-800 bg-[#090e17] p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-400">{eng.chainTitle}</span>
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    result.coordinationOk ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {result.coordinationOk ? 'OK' : 'CHECK'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 font-mono text-center tabular-nums">
                <div className="rounded-lg bg-slate-900/90 p-2">
                  <div className="text-[10px] text-slate-500">Ib (load)</div>
                  <div className="text-sm font-bold text-slate-100">
                    {result.currentA.toFixed(1)} A
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900/90 p-2">
                  <div className="text-[10px] text-slate-500">In (PIA)</div>
                  <div className="text-sm font-bold text-sky-400">
                    {result.breaker?.rating ? `${result.breaker.rating} A` : '>63 A'}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900/90 p-2">
                  <div className="text-[10px] text-slate-500">Iz (cable)</div>
                  <div className="text-sm font-bold text-emerald-400">
                    {result.deratedAmpacityA.toFixed(1)} A
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="divide-y divide-slate-800/80 text-sm">
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-400">{eng.cableSpecLabel}</span>
              <span className="font-mono font-bold text-sky-300 tabular-nums">
                {result.cableDesignation}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-400">{t.resPia}</span>
              <span className="font-mono font-bold text-slate-100 tabular-nums">
                {result.breaker ? result.breaker.label : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-400">{t.resTube}</span>
              <span className="font-mono font-bold text-slate-100 tabular-nums">
                {result.tubeMm
                  ? result.isMainFeeder
                    ? `Ø ${result.tubeMm} mm (${t.tubeMinVerify})`
                    : `Ø ${result.tubeMm} mm`
                  : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-400">{t.resDrop}</span>
              <span className="font-mono font-bold text-amber-300 tabular-nums">
                {result.dropPercent > 0
                  ? `${result.dropV.toFixed(2)} V (${result.dropPercent.toFixed(2)}%)`
                  : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-400">{eng.iccLabel}</span>
              <span className="font-mono text-xs font-semibold text-slate-300 tabular-nums">
                {result.estimatedIccA > 0 ? `≈ ${result.estimatedIccA.toFixed(0)} A` : '—'}
              </span>
            </div>
            {result.upstreamDropPercent > 0 && (
              <div className="flex items-center justify-between py-2">
                <span className="text-slate-400">{eng.cascadeLabel}</span>
                <span
                  className={`font-mono text-xs font-bold tabular-nums ${
                    result.cascadeOk ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {result.totalCascadeDropPercent.toFixed(2)}% / {result.cascadeLimitPercent}%
                </span>
              </div>
            )}
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-400">{eng.factorsLabel}</span>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {result.tempFactor.toFixed(2)} × {result.groupFactor.toFixed(2)} ×{' '}
                {result.methodFactor.toFixed(2)} = {result.combinedFactor.toFixed(2)}
              </span>
            </div>
          </div>

          {/* ITC-BT-24 Fault Loop & Short-Circuit Verification */}
          {result.currentA > 0 && (
            <div
              className={`rounded-xl border p-3.5 text-xs ${
                result.magneticTripOk && result.thermalShortCircuitOk
                  ? 'border-emerald-500/30 bg-[#090e17]'
                  : 'border-amber-500/45 bg-amber-950/20'
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-300">{eng.faultTitle}</span>
                <span
                  className={`font-mono text-[11px] font-bold ${
                    result.magneticTripOk && result.thermalShortCircuitOk
                      ? 'text-emerald-400'
                      : 'text-amber-300'
                  }`}
                >
                  {result.magneticTripOk && result.thermalShortCircuitOk
                    ? eng.okShort
                    : eng.checkShort}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 font-mono text-[11px] tabular-nums">
                <div className="rounded-lg bg-slate-900/90 px-2 py-1.5">
                  <div className="text-[10px] text-slate-500">{eng.zsLabel}</div>
                  <div
                    className={`font-bold ${
                      result.loopImpedanceZsOhm <= result.maxZsOhm
                        ? 'text-emerald-300'
                        : 'text-rose-400'
                    }`}
                  >
                    {result.loopImpedanceZsOhm.toFixed(2)} / {result.maxZsOhm.toFixed(2)} Ω
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900/90 px-2 py-1.5">
                  <div className="text-[10px] text-slate-500">{eng.icnLabel}</div>
                  <div className="font-bold text-sky-300">≥ {result.recommendedIcnKa} kA</div>
                </div>
                <div className="rounded-lg bg-slate-900/90 px-2 py-1.5">
                  <div className="text-[10px] text-slate-500">k²S² ≥ I²t</div>
                  <div
                    className={`font-bold ${
                      result.thermalShortCircuitOk ? 'text-emerald-300' : 'text-rose-400'
                    }`}
                  >
                    {result.thermalShortCircuitOk ? 'OK' : 'FAIL'}
                  </div>
                </div>
              </div>
              <p
                className={`mt-2 text-[11px] leading-snug ${
                  result.magneticTripOk ? 'text-emerald-300/90' : 'text-amber-200'
                }`}
              >
                {result.magneticTripOk ? eng.magTripOk : eng.magTripFail}
              </p>
            </div>
          )}

          {/* Visual Gauge + Copper Cross-Section */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#090e17] p-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t.dropGaugeLabel}</span>
                <span className="font-mono tabular-nums">
                  {t.limitLabel} {lineType}%
                </span>
              </div>
              <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-slate-800">
                <motion.div
                  animate={{ width: `${dropRatio}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                  className={`h-full rounded-full ${
                    !result.valid
                      ? 'bg-rose-500'
                      : dropRatio > 80
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                  }`}
                />
              </div>
              <div className="mt-2 text-[11px] text-slate-400">
                {eng.governingLabel}:{' '}
                <span className="text-slate-200 font-medium">
                  {eng.governingNames[result.governing]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3.5 sm:justify-end">
              <div className="text-right">
                <div className="text-xs text-slate-400">{eng.crossSectionMat(result.material)}</div>
                <div
                  className={`font-mono text-sm font-bold tabular-nums ${
                    result.material === 'Cu' ? 'text-amber-400' : 'text-slate-200'
                  }`}
                >
                  {result.cableMm2 ? `${result.cableMm2} mm²` : '—'}
                </div>
                <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                  ρ={result.rho} ·{' '}
                  {lang === 'es'
                    ? `${result.phase}-F`
                    : lang === 'en'
                      ? `${result.phase}-Ph`
                      : `${result.phase}-Ф`}
                </div>
              </div>
              <svg viewBox="0 0 96 96" className="h-16 w-16 shrink-0" aria-hidden="true">
                <circle
                  cx="48"
                  cy="48"
                  r={Math.min(44, wireRadius + 6)}
                  fill="#1e293b"
                  stroke="#475569"
                  strokeWidth="1.5"
                />
                <motion.circle
                  cx="48"
                  cy="48"
                  animate={{ r: wireRadius }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  fill={result.material === 'Cu' ? '#d97706' : '#94a3b8'}
                  stroke={result.material === 'Cu' ? '#fbbf24' : '#e2e8f0'}
                  strokeWidth="1.5"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={Math.max(3, wireRadius * 0.35)}
                  fill={result.material === 'Cu' ? '#f59e0b' : '#cbd5e1'}
                  fillOpacity="0.45"
                />
              </svg>
            </div>
          </div>

          {errorText ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/35 p-3 text-xs leading-relaxed text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorText}</span>
            </div>
          ) : !result.magneticTripOk || !result.thermalShortCircuitOk || (result.upstreamDropPercent > 0 && !result.cascadeOk) ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/45 bg-amber-950/30 p-3 text-xs leading-relaxed text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {!result.magneticTripOk
                  ? eng.magTripFail
                  : result.upstreamDropPercent > 0 && !result.cascadeOk
                    ? `${eng.cascadeLabel}: ${result.totalCascadeDropPercent.toFixed(2)}% > ${result.cascadeLimitPercent}%`
                    : `${eng.adiabaticLabel} — ${eng.checkShort}`}
              </span>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-950/30 p-3 text-xs leading-relaxed text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {t.okStatus} {t.noteStatus}
              </span>
            </div>
          )}

          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{t.disclaimer}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
