import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ChevronDown,
  Search,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
} from 'lucide-react';
import type { Lang } from '../types';
import { LED_DATA } from '../data/content';
import { UI } from '../data/uiStrings';
import { calculateLedSizing } from '../lib/electrical';
import { renderRichLines, stripLeadingEmoji } from '../lib/text';

interface LedReferenceProps {
  lang: Lang;
  onBack: () => void;
}

export function LedReference({ lang, onBack }: LedReferenceProps) {
  const data = LED_DATA[lang];
  const ui = UI[lang].led;

  const [len, setLen] = useState('5');
  const [wm, setWm] = useState('14.4');
  const [volt, setVolt] = useState('24');
  const [cable, setCable] = useState('3');
  const [sec, setSec] = useState('1.5');
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(1);

  const calc = useMemo(
    () =>
      calculateLedSizing({
        lengthM: parseFloat(len),
        powerPerM: parseFloat(wm),
        voltageV: parseFloat(volt),
        cableLengthM: parseFloat(cable),
        cableSectionMm2: parseFloat(sec),
      }),
    [len, wm, volt, cable, sec]
  );

  const errorMessage = useMemo(() => {
    switch (calc.reason) {
      case 'invalid-length':
        return ui.invalidLength;
      case 'invalid-power':
        return ui.invalidPower;
      case 'invalid-cable':
        return ui.invalidCable;
      case 'load-too-large':
        return ui.loadTooLarge;
      default:
        return null;
    }
  }, [calc.reason, ui]);

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data.sections.map((s, idx) => ({ title: s[0], body: s[1], idx }));
    return data.sections
      .map((s, idx) => ({ title: s[0], body: s[1], idx }))
      .filter(
        (item) =>
          item.body !== '' &&
          (item.title.toLowerCase().includes(q) || item.body.toLowerCase().includes(q))
      );
  }, [data.sections, query]);

  const dropRatio = calc.valid && !calc.isMains ? Math.min(100, (calc.dropPercent / 5) * 100) : 0;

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
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-400">
          <Lightbulb className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            {stripLeadingEmoji(data.title)}
          </h1>
          <p className="text-xs text-slate-400">
            {data.sections.filter((s) => s[1] !== '').length} {ui.sectionsCount} · 5–230 V
          </p>
        </div>
      </div>

      {/* Calculator Card */}
      <div className="grid grid-cols-1 gap-5 rounded-2xl border border-amber-500/30 bg-[#0f172a]/90 p-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <h2 className="text-sm font-semibold text-amber-300">
            {stripLeadingEmoji(data.calcTitle)}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-slate-300">{data.lLen}</span>
              <input
                type="number"
                value={len}
                onChange={(e) => setLen(e.target.value)}
                min={0.1}
                max={100}
                step={0.5}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 font-mono text-sm text-slate-100 tabular-nums focus:border-amber-400 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-300">{data.lWm}</span>
              <input
                type="number"
                value={wm}
                onChange={(e) => setWm(e.target.value)}
                min={0.1}
                max={100}
                step={0.1}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 font-mono text-sm text-slate-100 tabular-nums focus:border-amber-400 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-300">{data.lVolt}</span>
              <select
                value={volt}
                onChange={(e) => setVolt(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 font-mono text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
              >
                {[5, 12, 24, 36, 44, 48, 230].map((v) => (
                  <option key={v} value={v}>
                    {v === 230 ? '230 V AC' : `${v} V DC`}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs text-slate-300">{data.lCable}</span>
              <input
                type="number"
                value={cable}
                onChange={(e) => setCable(e.target.value)}
                min={0}
                max={500}
                step={0.5}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 font-mono text-sm text-slate-100 tabular-nums focus:border-amber-400 focus:outline-none"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs text-slate-300">{data.lSec}</span>
            <select
              value={sec}
              onChange={(e) => setSec(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 font-mono text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
            >
              {[0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10].map((s) => (
                <option key={s} value={s}>
                  {s} mm²
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#090e17] p-4 lg:col-span-6">
          <div className="divide-y divide-slate-800/80">
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-slate-400">{data.rTotal}</span>
              <span className="font-mono text-base font-bold text-slate-100 tabular-nums">
                {calc.valid ? `${calc.totalW.toFixed(0)} W` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-slate-400">{data.rDriver}</span>
              <span className="font-mono text-base font-bold text-amber-300 tabular-nums">
                {calc.valid
                  ? calc.isMains
                    ? ui.noDriver
                    : `≥ ${calc.driverW.toFixed(0)} W (${calc.recommendedDriverW} W)`
                  : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-slate-400">{data.rCur}</span>
              <span className="font-mono text-base font-bold text-slate-100 tabular-nums">
                {calc.valid ? `${calc.currentA.toFixed(2)} A` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-slate-400">{data.rDrop}</span>
              <span className="font-mono text-base font-bold text-sky-400 tabular-nums">
                {calc.valid
                  ? calc.isMains
                    ? ui.mainsDrop
                    : `${calc.dropV.toFixed(2)} V (${calc.dropPercent.toFixed(1)}%)`
                  : '—'}
              </span>
            </div>
          </div>

          {!calc.isMains && calc.valid && (
            <div>
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>ΔU</span>
                <span className="font-mono tabular-nums">{ui.dropThreshold}</span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-800">
                <motion.div
                  animate={{ width: `${dropRatio}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                  className={`h-full rounded-full ${
                    calc.dropPercent <= 5 ? 'bg-emerald-400' : 'bg-rose-500'
                  }`}
                />
              </div>
            </div>
          )}

          {errorMessage ? (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/35 p-3 text-xs text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          ) : calc.isMains ? (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-950/30 p-3 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{ui.mainsWarn}</span>
            </div>
          ) : calc.dropPercent <= 5 ? (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/30 p-3 text-xs text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{stripLeadingEmoji(data.ok)}</span>
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/35 p-3 text-xs text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{stripLeadingEmoji(data.warn)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Search reference sections */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={ui.searchPlaceholder}
          className="w-full rounded-xl border border-slate-800 bg-[#0f172a] py-3 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
        />
      </div>

      {/* Sections list */}
      <div className="space-y-2.5">
        {filteredSections.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-6 text-center text-sm text-slate-400">
            {ui.noResults}
          </div>
        ) : (
          filteredSections.map((item) => {
            if (item.body === '') {
              return (
                <h3
                  key={item.idx}
                  className="pt-3 text-xs font-semibold tracking-wide text-sky-400"
                >
                  {stripLeadingEmoji(item.title)}
                </h3>
              );
            }
            const isOpen = openIdx === item.idx;
            return (
              <div
                key={item.idx}
                className={`overflow-hidden rounded-xl border transition-colors ${
                  isOpen
                    ? 'border-amber-500/45 bg-[#0f172a]'
                    : 'border-slate-800 bg-[#0f172a]/75 hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : item.idx)}
                  aria-expanded={isOpen}
                  className="flex min-h-[50px] w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold text-amber-200">
                    {stripLeadingEmoji(item.title)}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-amber-400' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-slate-800/80 px-4 py-3.5 text-sm leading-relaxed text-slate-300">
                        {renderRichLines(item.body)}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
