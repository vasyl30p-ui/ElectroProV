import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { Lang } from '../types';
import { UI } from '../data/uiStrings';
import {
  CABLE_SIZES,
  calculateEarthSizing,
  type EarthSystem,
} from '../lib/electrical';

type EarthSegmentKey = 'buried' | 'conduit' | 'mainBond' | 'supplementary' | 'cpc';

interface EarthModuleProps {
  lang: Lang;
  onBack: () => void;
}

export function EarthModule({ lang, onBack }: EarthModuleProps) {
  const t = UI[lang].earth;

  const [segment, setSegment] = useState<EarthSegmentKey>('buried');
  const [phaseSection, setPhaseSection] = useState<number>(10);
  const [system, setSystem] = useState<EarthSystem>('TT');
  const [wet, setWet] = useState<boolean>(true);
  const [rcdMa, setRcdMa] = useState<30 | 100 | 300>(30);
  const [raInput, setRaInput] = useState<string>('');

  const parsedRa = raInput.trim() === '' ? null : parseFloat(raInput);

  const calc = useMemo(
    () =>
      calculateEarthSizing({
        phaseSection,
        system,
        measuredOhm: parsedRa,
        wet,
        rcdMa,
      }),
    [phaseSection, system, parsedRa, wet, rcdMa]
  );

  const minSectionLabel = useMemo(() => {
    switch (segment) {
      case 'buried':
        return '35 mm² Cu';
      case 'conduit':
        return '16 mm² Cu';
      case 'mainBond':
        return `${calc.mainBondSection} mm² Cu`;
      case 'supplementary':
        return `${calc.supplementaryBondUnprotected} mm² Cu (${calc.supplementaryBondProtected} mm²)`;
      case 'cpc':
        return `${calc.cpcSection} mm² Cu`;
    }
  }, [segment, calc]);

  const raStatus = useMemo(() => {
    if (calc.invalidOhm) {
      return { kind: 'error' as const, text: t.raInvalid };
    }
    if (system === 'TN') {
      return { kind: 'info' as const, text: t.raTnNote };
    }
    if (system === 'IT') {
      return { kind: 'info' as const, text: t.raItNote };
    }
    if (parsedRa === null || parsedRa === 0) {
      return { kind: 'info' as const, text: t.raTtPrompt };
    }
    if (calc.earthComplies) {
      return { kind: 'ok' as const, text: t.raOk };
    }
    return { kind: 'error' as const, text: t.raHigh };
  }, [calc, system, parsedRa, t]);

  const gaugePct =
    system === 'TT' && !calc.invalidOhm && parsedRa !== null && parsedRa > 0
      ? Math.min(100, (parsedRa / calc.maxEarthOhm) * 100)
      : 0;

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

      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">{t.title}</h1>
        <p className="text-sm text-slate-400">{t.lead}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-5 lg:col-span-6">
          <label className="block">
            <span className="text-xs font-medium text-slate-300">{t.sectionTypeLabel}</span>
            <select
              value={segment}
              onChange={(e) => setSegment(e.target.value as EarthSegmentKey)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
            >
              <option value="buried">{t.options.buried}</option>
              <option value="conduit">{t.options.conduit}</option>
              <option value="mainBond">{t.options.mainBond}</option>
              <option value="supplementary">{t.options.supplementary}</option>
              <option value="cpc">{t.options.cpc}</option>
            </select>
          </label>

          {(segment === 'cpc' || segment === 'mainBond') && (
            <label className="block">
              <span className="text-xs font-medium text-slate-300">{t.phaseSectionLabel}</span>
              <select
                value={phaseSection}
                onChange={(e) => setPhaseSection(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 font-mono text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
              >
                {CABLE_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s} mm²
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="text-xs font-medium text-slate-300">{t.systemLabel}</span>
              <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-[#090e17] p-1">
                {(['TT', 'TN', 'IT'] as EarthSystem[]).map((sys) => (
                  <button
                    key={sys}
                    type="button"
                    onClick={() => setSystem(sys)}
                    className={`min-h-[36px] rounded-lg font-mono text-xs font-semibold transition cursor-pointer ${
                      system === sys
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sys}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-xs font-medium text-slate-300">{t.envLabel}</span>
              <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-[#090e17] p-1">
                <button
                  type="button"
                  onClick={() => setWet(false)}
                  className={`min-h-[36px] rounded-lg px-2 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                    !wet ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.dry}
                </button>
                <button
                  type="button"
                  onClick={() => setWet(true)}
                  className={`min-h-[36px] rounded-lg px-2 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                    wet ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.wet}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-slate-300">{t.rcdLabel}</span>
              <select
                value={rcdMa}
                onChange={(e) => setRcdMa(Number(e.target.value) as 30 | 100 | 300)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 font-mono text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
              >
                <option value={30}>30 mA (0.03 A)</option>
                <option value={100}>100 mA (0.10 A)</option>
                <option value={300}>300 mA (0.30 A)</option>
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-300">{t.raLabel}</span>
              <input
                type="number"
                value={raInput}
                onChange={(e) => setRaInput(e.target.value)}
                placeholder={t.raPlaceholder}
                min={0}
                max={10000}
                step={0.1}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 font-mono text-sm text-slate-100 tabular-nums focus:border-emerald-400 focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Result & Grounding Schematic */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-500/35 bg-[#0f172a]/90 p-5 lg:col-span-6">
          <div className="divide-y divide-slate-800/80">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-sm text-slate-400">{t.minSectionLabel}</span>
              <span className="font-mono text-lg font-bold text-emerald-400 tabular-nums">
                {minSectionLabel}
              </span>
            </div>
            {system === 'TT' && (
              <div className="flex items-center justify-between py-2.5">
                <span className="text-sm text-slate-400">{t.maxRaLabel}</span>
                <span className="font-mono text-base font-bold text-slate-100 tabular-nums">
                  {calc.maxEarthOhm.toFixed(0)} Ω ({calc.touchVoltageV} V / {rcdMa} mA)
                </span>
              </div>
            )}
          </div>

          {segment === 'supplementary' && (
            <p className="text-xs text-slate-400">{t.bondingNote}</p>
          )}

          {/* Animated earth rod schematic */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#090e17] p-4">
            <svg viewBox="0 0 180 96" className="h-24 w-44 shrink-0" aria-hidden="true">
              {/* Earth ground plane */}
              <line x1="12" y1="36" x2="168" y2="36" stroke="#334155" strokeWidth="2" />
              {/* Yellow-green PE cable */}
              <path
                d="M28 12 H90 V36"
                stroke="#facc15"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="ep-current-flow"
              />
              <path
                d="M28 12 H90 V36"
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="6 6"
              />
              {/* Ground electrode spike */}
              <rect x="86" y="34" width="8" height="44" rx="2" fill="#d97706" />
              {/* Equipotential rings */}
              <path d="M70 50 Q90 60 110 50" fill="none" stroke="#10b981" strokeOpacity="0.55" strokeWidth="1.5" />
              <path d="M56 62 Q90 76 124 62" fill="none" stroke="#10b981" strokeOpacity="0.35" strokeWidth="1.5" />
              <path d="M44 74 Q90 92 136 74" fill="none" stroke="#10b981" strokeOpacity="0.2" strokeWidth="1.5" />
              {/* Labels */}
              <text x="12" y="25" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                PE ({system})
              </text>
              <text x="112" y="25" fill="#34d399" fontSize="10" fontFamily="monospace">
                Ra {parsedRa && parsedRa > 0 ? `${parsedRa}Ω` : '—'}
              </text>
            </svg>

            {system === 'TT' && (
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Ra / Ra max</span>
                  <span className="font-mono tabular-nums">{gaugePct.toFixed(0)}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                  <motion.div
                    animate={{ width: `${gaugePct}%` }}
                    transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                    className={`h-full rounded-full ${
                      calc.earthComplies === false ? 'bg-rose-500' : 'bg-emerald-400'
                    }`}
                  />
                </div>
                <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {calc.touchVoltageV} V · {rcdMa} mA
                </div>
              </div>
            )}

            {calc.imdRequired && (
              <div className="min-w-0 flex-1 space-y-1 rounded-xl border border-indigo-500/35 bg-indigo-950/30 p-3">
                <div className="font-mono text-[11px] font-bold text-indigo-300">
                  IMD REQUIRED · IT
                </div>
                <p className="text-[11px] leading-snug text-slate-300">
                  {lang === 'es'
                    ? 'Vigila permanente de aislamiento (R_iso). El primer defecto a tierra no dispara el corte.'
                    : lang === 'en'
                      ? 'Permanent Insulation Monitoring Device (IMD). First earth fault alerts without tripping.'
                      : 'Постійний контроль ізоляції (IMD). Перше замикання на землю сигналізує без відключення.'}
                </p>
              </div>
            )}
          </div>

          <div
            className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
              raStatus.kind === 'ok'
                ? 'border-emerald-500/35 bg-emerald-950/30 text-emerald-200'
                : raStatus.kind === 'error'
                  ? 'border-rose-500/40 bg-rose-950/35 text-rose-200'
                  : 'border-sky-500/30 bg-sky-950/25 text-sky-200'
            }`}
          >
            {raStatus.kind === 'ok' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : raStatus.kind === 'error' ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{raStatus.text}</span>
          </div>
        </div>
      </div>

      {/* Reference Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {t.cards.map((card, i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-800 bg-[#0f172a]/85 p-4"
          >
            <h2 className="text-sm font-semibold text-emerald-300">{card.title}</h2>
            <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-400 sm:text-sm">
              {card.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
