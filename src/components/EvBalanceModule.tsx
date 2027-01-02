import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Car, Activity, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { Lang } from '../types';
import { UI } from '../data/uiStrings';
import {
  calculateEvCharging,
  calculatePhaseBalance,
  type EvPowerPreset,
  type InstallMethodKey,
} from '../lib/electrical';
import { AnimatedEvIcon } from './AnimatedIcons';

interface EvBalanceModuleProps {
  lang: Lang;
  onBack: () => void;
}

const TEXT: Record<
  Lang,
  {
    title: string;
    lead: string;
    tabEv: string;
    tabBalance: string;
    evPowerLabel: string;
    evLenLabel: string;
    evMethodLabel: string;
    evDcSensorLabel: string;
    evDcYes: string;
    evDcNo: string;
    evCableLabel: string;
    evBreakerLabel: string;
    evTubeLabel: string;
    evRcdLabel: string;
    evDropLabel: string;
    evSupplyLabel: string;
    evNoteA: string;
    evNoteB: string;
    l1: string;
    l2: string;
    l3: string;
    simultaneity: string;
    pf: string;
    installedW: string;
    demandW: string;
    unbalance: string;
    neutralCurrent: string;
    recBreaker: string;
    statusBalanced: string;
    statusWarning: string;
    statusCritical: string;
    balanceTip: string;
    methods: Record<InstallMethodKey, string>;
    errEvLen: string;
    errEvOver: string;
    errBalance: string;
    phaseSuffix: (p: 1 | 3) => string;
  }
> = {
  ua: {
    title: 'EV-зарядка та баланс фаз',
    lead: 'Підбір лінії Wallbox (ITC-BT-52) і розрахунок перекосу фаз L1/L2/L3 з коефіцієнтом одночасності.',
    tabEv: 'EV Wallbox (ITC-BT-52)',
    tabBalance: 'Баланс фаз L1/L2/L3',
    evPowerLabel: 'Потужність зарядки',
    evLenLabel: 'Довжина кабелю від щитка (м)',
    evMethodLabel: 'Спосіб прокладання',
    evDcSensorLabel: 'Вбудований датчик 6 mA DC у станції?',
    evDcYes: 'Так (є 6 mA DC)',
    evDcNo: 'Ні (без датчика)',
    evCableLabel: 'Рекомендований кабель',
    evBreakerLabel: 'Автомат PIA',
    evTubeLabel: 'Гофра / труба (мін.)',
    evRcdLabel: 'Потрібний ПЗВ (ID)',
    evDropLabel: 'Падіння напруги (ΔU)',
    evSupplyLabel: 'Живлення',
    evNoteA: 'Достатньо ПЗВ Type A (30 mA), оскільки станція вже має захист 6 mA DC.',
    evNoteB: 'Потрібен ПЗВ Type B (30 mA) або зовнішній модуль контролю 6 mA DC!',
    l1: 'Фаза L1 (Вт)',
    l2: 'Фаза L2 (Вт)',
    l3: 'Фаза L3 (Вт)',
    simultaneity: 'Коефіцієнт одночасності (Ks)',
    pf: 'cos φ',
    installedW: 'Встановлена потужність',
    demandW: 'Розрахункова (з Ks)',
    unbalance: 'Перекіс фаз',
    neutralCurrent: 'Струм у нейтралі (In)',
    recBreaker: 'Рекомендований ввід (3P/4P)',
    statusBalanced: 'Фази добре збалансовані (≤15%).',
    statusWarning: 'Помірний перекіс (15–30%) — бажано перерозподілити потужні прилади.',
    statusCritical: 'Критичний перекіс (>30%)! Високий струм у нейтралі — перенеси частину навантаження.',
    balanceTip: 'Векторний розрахунок нейтралі враховує зсув фаз 120°: In = √(I₁² + I₂² + I₃² − I₁I₂ − I₂I₃ − I₃I₁).',
    methods: {
      B1: 'B1 · Жила в гофрі у стіні',
      B2: 'B2 · Багатожильний у трубі',
      C: 'C · Відкрито по стіні',
      E: 'E · На лотку / в повітрі',
    },
    errEvLen: 'Введи довжину кабелю від 0.5 до 200 м.',
    errEvOver: 'Для цієї довжини та потужності перевищено ліміт ΔU або 63 A — потрібен проєктний розрахунок.',
    errBalance: 'Перевір дані: потужність ≥ 0, Ks від 0.2 до 1.0, cos φ від 0.5 до 1.0.',
    phaseSuffix: (p) => `${p}-Ф`,
  },
  es: {
    title: 'Recarga EV y equilibrio de fases',
    lead: 'Cálculo de línea para Wallbox (ITC-BT-52) y balance de cargas L1/L2/L3 con simultaneidad.',
    tabEv: 'EV Wallbox (ITC-BT-52)',
    tabBalance: 'Balance L1/L2/L3',
    evPowerLabel: 'Potencia del cargador',
    evLenLabel: 'Longitud desde cuadro (m)',
    evMethodLabel: 'Método de instalación',
    evDcSensorLabel: '¿Lleva detector interno 6 mA DC?',
    evDcYes: 'Sí (6 mA DC integrado)',
    evDcNo: 'No (sin detector)',
    evCableLabel: 'Cable recomendado',
    evBreakerLabel: 'Automático PIA',
    evTubeLabel: 'Tubo corrugado (mín.)',
    evRcdLabel: 'Diferencial (ID)',
    evDropLabel: 'Caída de tensión (ΔU)',
    evSupplyLabel: 'Suministro',
    evNoteA: 'Válido diferencial Clase A (30 mA) gracias a la protección 6 mA DC interna.',
    evNoteB: 'Obligatorio diferencial Clase B (30 mA) o detector externo de 6 mA DC.',
    l1: 'Fase L1 (W)',
    l2: 'Fase L2 (W)',
    l3: 'Fase L3 (W)',
    simultaneity: 'Coef. simultaneidad (Ks)',
    pf: 'cos φ',
    installedW: 'Potencia instalada',
    demandW: 'Potencia de cálculo',
    unbalance: 'Desequilibrio',
    neutralCurrent: 'Corriente de neutro (In)',
    recBreaker: 'IGA recomendado (3P/4P)',
    statusBalanced: 'Fases correctamente equilibradas (≤15%).',
    statusWarning: 'Desequilibrio moderado (15–30%). Conviene redistribuir cargas.',
    statusCritical: 'Desequilibrio crítico (>30%). Elevada corriente en neutro.',
    balanceTip: 'Cálculo vectorial del neutro a 120°: In = √(I₁² + I₂² + I₃² − I₁I₂ − I₂I₃ − I₃I₁).',
    methods: {
      B1: 'B1 · Unipolar bajo tubo empotrado',
      B2: 'B2 · Multiconductor bajo tubo',
      C: 'C · Sobre superficie / pared',
      E: 'E · Bandeja / al aire',
    },
    errEvLen: 'Introduce una longitud entre 0.5 y 200 m.',
    errEvOver: 'Para esta longitud y potencia se supera ΔU o 63 A — requiere cálculo de proyecto.',
    errBalance: 'Revisa los datos: potencia ≥ 0, Ks entre 0.2 y 1.0, cos φ entre 0.5 y 1.0.',
    phaseSuffix: (p) => `${p}-F`,
  },
  en: {
    title: 'EV Charging & Phase Balance',
    lead: 'Wallbox feeder sizing (ITC-BT-52) and 3-phase L1/L2/L3 unbalance with simultaneity factor.',
    tabEv: 'EV Wallbox (ITC-BT-52)',
    tabBalance: 'Phase Balance L1/L2/L3',
    evPowerLabel: 'Charger power',
    evLenLabel: 'Cable run from panel (m)',
    evMethodLabel: 'Installation method',
    evDcSensorLabel: 'Built-in 6 mA DC detection?',
    evDcYes: 'Yes (6 mA DC built-in)',
    evDcNo: 'No (external required)',
    evCableLabel: 'Recommended cable',
    evBreakerLabel: 'PIA breaker',
    evTubeLabel: 'Conduit Ø (min.)',
    evRcdLabel: 'Required RCD (ID)',
    evDropLabel: 'Voltage drop (ΔU)',
    evSupplyLabel: 'Supply',
    evNoteA: 'Type A RCD (30 mA) is sufficient with integrated 6 mA DC protection.',
    evNoteB: 'Type B RCD (30 mA) or external 6 mA DC residual current monitor required!',
    l1: 'Phase L1 (W)',
    l2: 'Phase L2 (W)',
    l3: 'Phase L3 (W)',
    simultaneity: 'Simultaneity factor (Ks)',
    pf: 'cos φ',
    installedW: 'Installed power',
    demandW: 'Design demand (with Ks)',
    unbalance: 'Phase unbalance',
    neutralCurrent: 'Neutral current (In)',
    recBreaker: 'Recommended main (3P/4P)',
    statusBalanced: 'Phases are well balanced (≤15%).',
    statusWarning: 'Moderate unbalance (15–30%) — redistribute heavy loads if possible.',
    statusCritical: 'Critical unbalance (>30%)! High neutral current — rebalance circuits.',
    balanceTip: 'Vector neutral calculation at 120°: In = √(I₁² + I₂² + I₃² − I₁I₂ − I₂I₃ − I₃I₁).',
    methods: {
      B1: 'B1 · Single-core in wall conduit',
      B2: 'B2 · Multi-core in conduit',
      C: 'C · Clipped direct on wall',
      E: 'E · Free air / cable tray',
    },
    errEvLen: 'Enter cable length between 0.5 and 200 m.',
    errEvOver: 'This run exceeds the ΔU or 63 A limit — requires custom project sizing.',
    errBalance: 'Check inputs: power ≥ 0, Ks between 0.2 and 1.0, cos φ between 0.5 and 1.0.',
    phaseSuffix: (p) => `${p}-Ph`,
  },
};

export function EvBalanceModule({ lang, onBack }: EvBalanceModuleProps) {
  const t = TEXT[lang];
  const [tab, setTab] = useState<'ev' | 'balance'>('ev');

  // EV state
  const [evPower, setEvPower] = useState<EvPowerPreset>(7.4);
  const [evLength, setEvLength] = useState('25');
  const [evMethod, setEvMethod] = useState<InstallMethodKey>('B1');
  const [hasDc6, setHasDc6] = useState<boolean>(true);

  // Phase balance state
  const [l1, setL1] = useState('4200');
  const [l2, setL2] = useState('3500');
  const [l3, setL3] = useState('2100');
  const [ks, setKs] = useState('0.75');
  const [pf, setPf] = useState('0.95');

  const parsedEvLen = parseFloat(evLength);
  const evLenInvalid = !Number.isFinite(parsedEvLen) || parsedEvLen < 0.5 || parsedEvLen > 200;

  const evResult = useMemo(
    () =>
      calculateEvCharging(
        {
          powerKw: evPower,
          lengthM: evLenInvalid ? 0.5 : parsedEvLen,
          installMethod: evMethod,
          hasInternalDc6mA: hasDc6,
        },
        lang
      ),
    [evPower, evLenInvalid, parsedEvLen, evMethod, hasDc6, lang]
  );

  const balResult = useMemo(
    () =>
      calculatePhaseBalance({
        l1Watts: parseFloat(l1),
        l2Watts: parseFloat(l2),
        l3Watts: parseFloat(l3),
        simultaneity: parseFloat(ks),
        powerFactor: parseFloat(pf),
      }),
    [l1, l2, l3, ks, pf]
  );

  const maxBarA = Math.max(16, balResult.l1A, balResult.l2A, balResult.l3A, balResult.neutralA);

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
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-lime-400/35 bg-lime-500/15 text-lime-300 shadow-[0_0_18px_-4px_rgba(163,230,53,0.6)]">
          <AnimatedEvIcon className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">{t.title}</h1>
          <p className="text-sm text-slate-400">{t.lead}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-800 bg-[#0c1424] p-1.5 sm:max-w-md">
        <button
          type="button"
          onClick={() => setTab('ev')}
          className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold transition cursor-pointer ${
            tab === 'ev'
              ? 'bg-lime-400 text-slate-950'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          <Car className="h-4 w-4" />
          <span>{t.tabEv}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('balance')}
          className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold transition cursor-pointer ${
            tab === 'balance'
              ? 'bg-sky-400 text-slate-950'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          <Activity className="h-4 w-4" />
          <span>{t.tabBalance}</span>
        </button>
      </div>

      {tab === 'ev' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-5 lg:col-span-6">
            <div>
              <span className="text-xs font-medium text-slate-300">{t.evPowerLabel}</span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {([3.7, 7.4, 11, 22] as EvPowerPreset[]).map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => setEvPower(kw)}
                    className={`min-h-[48px] rounded-xl border font-mono text-sm font-bold transition cursor-pointer ${
                      evPower === kw
                        ? 'border-lime-400 bg-lime-500/20 text-lime-200'
                        : 'border-slate-800 bg-[#090e17] text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div>{kw} kW</div>
                    <div className="text-[10px] font-medium opacity-75">
                      {kw >= 11 ? `400V · ${t.phaseSuffix(3)}` : `230V · ${t.phaseSuffix(1)}`}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-slate-300">{t.evLenLabel}</span>
                <input
                  type="number"
                  value={evLength}
                  onChange={(e) => setEvLength(e.target.value)}
                  min={0.5}
                  max={200}
                  step={0.5}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 font-mono text-sm text-slate-100 tabular-nums focus:border-lime-400 focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-300">{t.evMethodLabel}</span>
                <select
                  value={evMethod}
                  onChange={(e) => setEvMethod(e.target.value as InstallMethodKey)}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 text-sm text-slate-100 focus:border-lime-400 focus:outline-none"
                >
                  {(['B1', 'B2', 'C', 'E'] as InstallMethodKey[]).map((m) => (
                    <option key={m} value={m}>
                      {t.methods[m]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <span className="text-xs font-medium text-slate-300">{t.evDcSensorLabel}</span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setHasDc6(true)}
                  className={`min-h-[42px] rounded-xl border px-3 text-xs font-semibold transition cursor-pointer ${
                    hasDc6
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-800 bg-[#090e17] text-slate-400'
                  }`}
                >
                  {t.evDcYes}
                </button>
                <button
                  type="button"
                  onClick={() => setHasDc6(false)}
                  className={`min-h-[42px] rounded-xl border px-3 text-xs font-semibold transition cursor-pointer ${
                    !hasDc6
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-slate-800 bg-[#090e17] text-slate-400'
                  }`}
                >
                  {t.evDcNo}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-lime-400/35 bg-[#0f172a]/90 p-5 lg:col-span-6">
            <div className="divide-y divide-slate-800/80 text-sm">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-400">{t.evSupplyLabel}</span>
                <span className="font-mono font-bold text-slate-100 tabular-nums">
                  {evResult.supply === '400-3'
                    ? `400 V (${t.phaseSuffix(3)})`
                    : `230 V (${t.phaseSuffix(1)})`}{' '}
                  · {evResult.currentA.toFixed(1)} A
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-400">{t.evCableLabel}</span>
                <span className="font-mono font-bold text-lime-300 tabular-nums">
                  {evLenInvalid ? '—' : evResult.cableDesignation}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-400">{t.evBreakerLabel}</span>
                <span className="font-mono font-bold text-slate-100 tabular-nums">
                  {evLenInvalid ? '—' : evResult.breakerLabel}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-400">{t.evRcdLabel}</span>
                <span className="font-mono font-bold text-sky-300 tabular-nums">
                  Type {evResult.rcdRecommendation} · 30 mA ({evResult.poles})
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-400">{t.evTubeLabel}</span>
                <span className="font-mono font-bold text-slate-100 tabular-nums">
                  {evLenInvalid ? '—' : `Ø ${evResult.tubeMm} mm`}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-400">{t.evDropLabel}</span>
                <span className="font-mono font-bold text-amber-300 tabular-nums">
                  {evLenInvalid ? '—' : `${evResult.dropPercent.toFixed(2)}%`}
                </span>
              </div>
            </div>

            {evLenInvalid || !evResult.valid ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/45 bg-rose-950/35 p-3 text-xs leading-relaxed text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{evLenInvalid ? t.errEvLen : t.errEvOver}</span>
              </div>
            ) : (
              <div
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
                  hasDc6
                    ? 'border-emerald-500/35 bg-emerald-950/30 text-emerald-200'
                    : 'border-amber-500/45 bg-amber-950/30 text-amber-200'
                }`}
              >
                {hasDc6 ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{hasDc6 ? t.evNoteA : t.evNoteB}</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-5 lg:col-span-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {[
                { label: t.l1, value: l1, setter: setL1, color: 'text-amber-300' },
                { label: t.l2, value: l2, setter: setL2, color: 'text-orange-300' },
                { label: t.l3, value: l3, setter: setL3, color: 'text-sky-300' },
              ].map((item) => (
                <label key={item.label} className="block">
                  <span className={`text-xs font-semibold ${item.color}`}>{item.label}</span>
                  <input
                    type="number"
                    value={item.value}
                    onChange={(e) => item.setter(e.target.value)}
                    min={0}
                    max={50000}
                    step={100}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 font-mono text-sm text-slate-100 tabular-nums focus:border-sky-400 focus:outline-none"
                  />
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-slate-400">{t.simultaneity}</span>
                <input
                  type="number"
                  value={ks}
                  onChange={(e) => setKs(e.target.value)}
                  min={0.2}
                  max={1}
                  step={0.05}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 font-mono text-sm text-slate-100 tabular-nums focus:border-sky-400 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs text-slate-400">{t.pf}</span>
                <input
                  type="number"
                  value={pf}
                  onChange={(e) => setPf(e.target.value)}
                  min={0.5}
                  max={1}
                  step={0.01}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 font-mono text-sm text-slate-100 tabular-nums focus:border-sky-400 focus:outline-none"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sky-500/35 bg-[#0f172a]/90 p-5 lg:col-span-7">
            <div className="space-y-3">
              {[
                { label: 'L1', amps: balResult.l1A, color: 'bg-amber-400' },
                { label: 'L2', amps: balResult.l2A, color: 'bg-orange-400' },
                { label: 'L3', amps: balResult.l3A, color: 'bg-sky-400' },
                { label: 'N', amps: balResult.neutralA, color: 'bg-indigo-400' },
              ].map((bar) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between font-mono text-xs tabular-nums">
                    <span className="font-bold text-slate-200">{bar.label}</span>
                    <span className="text-slate-300">{bar.amps.toFixed(1)} A</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                    <motion.div
                      animate={{ width: `${Math.min(100, (bar.amps / maxBarA) * 100)}%` }}
                      transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                      className={`h-full rounded-full ${bar.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 font-mono tabular-nums">
              <div className="rounded-xl bg-[#090e17] p-3">
                <div className="text-[10px] text-slate-500">{t.installedW}</div>
                <div className="mt-0.5 text-sm font-bold text-slate-100">
                  {(balResult.totalInstalledW / 1000).toFixed(2)} kW
                </div>
              </div>
              <div className="rounded-xl bg-[#090e17] p-3">
                <div className="text-[10px] text-slate-500">{t.demandW}</div>
                <div className="mt-0.5 text-sm font-bold text-sky-300">
                  {(balResult.designDemandW / 1000).toFixed(2)} kW
                </div>
              </div>
              <div className="rounded-xl bg-[#090e17] p-3">
                <div className="text-[10px] text-slate-500">{t.unbalance}</div>
                <div
                  className={`mt-0.5 text-sm font-bold ${
                    balResult.status === 'balanced'
                      ? 'text-emerald-400'
                      : balResult.status === 'warning'
                        ? 'text-amber-300'
                        : 'text-rose-400'
                  }`}
                >
                  {balResult.unbalancePercent.toFixed(1)}%
                </div>
              </div>
              <div className="rounded-xl bg-[#090e17] p-3">
                <div className="text-[10px] text-slate-500">{t.recBreaker}</div>
                <div className="mt-0.5 text-sm font-bold text-emerald-300">
                  {!balResult.valid || balResult.totalInstalledW === 0
                    ? '—'
                    : `C${balResult.recommendedMainInA} 4P`}
                </div>
              </div>
            </div>

            {!balResult.valid ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/45 bg-rose-950/35 p-3 text-xs leading-relaxed text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{t.errBalance}</span>
              </div>
            ) : (
              <div
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
                  balResult.status === 'balanced'
                    ? 'border-emerald-500/35 bg-emerald-950/30 text-emerald-200'
                    : balResult.status === 'warning'
                      ? 'border-amber-500/40 bg-amber-950/30 text-amber-200'
                      : 'border-rose-500/45 bg-rose-950/35 text-rose-200'
                }`}
              >
                {balResult.status === 'balanced' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>
                  {balResult.status === 'balanced'
                    ? t.statusBalanced
                    : balResult.status === 'warning'
                      ? t.statusWarning
                      : t.statusCritical}
                </span>
              </div>
            )}

            <p className="font-mono text-[11px] text-slate-500">{t.balanceTip}</p>
          </div>
        </div>
      )}
    </div>
  );
}
