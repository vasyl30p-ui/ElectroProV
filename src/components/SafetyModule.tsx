import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ChevronDown,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import type { Lang } from '../types';
import { PRL_CM, PRL_DATA, PRL_GLOVES } from '../data/content';
import { UI } from '../data/uiStrings';
import { stripLeadingEmoji } from '../lib/text';

interface SafetyModuleProps {
  lang: Lang;
  checked: boolean[];
  onToggleStep: (index: number) => void;
  onResetSteps: () => void;
  onBack: () => void;
}

export function SafetyModule({
  lang,
  checked,
  onToggleStep,
  onResetSteps,
  onBack,
}: SafetyModuleProps) {
  const t = PRL_DATA[lang];
  const [openAcc, setOpenAcc] = useState<Record<string, boolean>>({
    gold: true,
    epi: false,
    dist: false,
    pas: true,
  });

  const doneCount = checked.filter(Boolean).length;
  const pct = (doneCount / 5) * 100;

  const toggle = (key: string) =>
    setOpenAcc((prev) => ({ ...prev, [key]: !prev[key] }));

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

      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-500/35 bg-orange-500/15 text-orange-400">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <div>
          <div className="text-xs font-mono font-medium text-orange-300">{t.badge}</div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            {stripLeadingEmoji(t.title)}
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">{t.lead}</p>
        </div>
      </div>

      {/* Section 1: 5 Golden Rules */}
      <section className="overflow-hidden rounded-2xl border border-orange-500/30 bg-[#0f172a]/90">
        <button
          type="button"
          onClick={() => toggle('gold')}
          aria-expanded={openAcc.gold}
          className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-3.5 text-left cursor-pointer"
        >
          <div>
            <div className="text-base font-bold text-orange-100">{t.goldTitle}</div>
            <div className="text-xs text-orange-300/80">{t.goldSub}</div>
          </div>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-orange-400 transition-transform ${
              openAcc.gold ? 'rotate-180' : ''
            }`}
          />
        </button>

        <AnimatePresence initial={false}>
          {openAcc.gold && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-3 border-t border-slate-800/80 p-5">
                <p className="text-xs leading-relaxed text-slate-400">{t.goldIntro}</p>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold text-orange-300 tabular-nums">
                    {t.progress.replace('{n}', String(doneCount))}
                  </span>
                  <button
                    type="button"
                    onClick={onResetSteps}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 text-xs font-semibold text-slate-200 transition hover:border-slate-500 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t.reset}
                  </button>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <motion.div
                    animate={{ width: `${pct}%` }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    className={`h-full rounded-full ${
                      doneCount === 5 ? 'bg-emerald-400' : 'bg-orange-400'
                    }`}
                  />
                </div>

                {doneCount === 5 && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-950/35 p-3 text-xs text-emerald-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{t.allDone}</span>
                  </div>
                )}

                <div className="space-y-2.5">
                  {t.steps.map((step, i) => {
                    const done = checked[i];
                    return (
                      <label
                        key={step.tag}
                        className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                          done
                            ? 'border-emerald-500/40 bg-emerald-950/25'
                            : 'border-slate-800 bg-[#090e17] hover:border-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={() => onToggleStep(i)}
                          className="mt-1 h-5 w-5 shrink-0 accent-emerald-400"
                        />
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-mono font-semibold text-orange-400">
                            {step.tag}
                          </div>
                          <div className="text-sm font-bold text-slate-100">{step.title}</div>
                          <ul className="space-y-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                            {step.points.map((pt, j) => (
                              <li key={j}>• {pt}</li>
                            ))}
                          </ul>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Section 2: PPE & Insulating Gloves */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0f172a]/90">
        <button
          type="button"
          onClick={() => toggle('epi')}
          aria-expanded={openAcc.epi}
          className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-3.5 text-left cursor-pointer"
        >
          <div>
            <div className="text-base font-bold text-orange-100">{t.epiTitle}</div>
            <div className="text-xs text-slate-400">{t.epiSub}</div>
          </div>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-orange-400 transition-transform ${
              openAcc.epi ? 'rotate-180' : ''
            }`}
          />
        </button>

        <AnimatePresence initial={false}>
          {openAcc.epi && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-4 border-t border-slate-800/80 p-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {t.epi.map((group, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-800 bg-[#090e17] p-4"
                    >
                      <h3 className="text-sm font-semibold text-orange-300">{group.title}</h3>
                      <ul className="mt-2 space-y-1 text-xs leading-relaxed text-slate-300">
                        {group.points.map((item, j) => (
                          <li key={j}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-xs tabular-nums">
                    <caption className="bg-[#090e17] px-3 py-2 text-left text-[11px] text-slate-400">
                      {t.gloveCaption}
                    </caption>
                    <thead className="bg-slate-900 text-orange-200">
                      <tr>
                        {t.gloveHead.map((h) => (
                          <th key={h} className="px-3 py-2 font-semibold whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 bg-[#0b111e] font-mono">
                      {PRL_GLOVES.map((row) => (
                        <tr key={row[0]}>
                          <td className="px-3 py-2 text-slate-200">{row[0]}</td>
                          <td className="px-3 py-2 text-slate-300">{row[1]}</td>
                          <td className="px-3 py-2 text-slate-300">{row[2]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-slate-400">{t.gloveNote}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Section 3: RD 614/2001 Approach Distances */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0f172a]/90">
        <button
          type="button"
          onClick={() => toggle('dist')}
          aria-expanded={openAcc.dist}
          className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-3.5 text-left cursor-pointer"
        >
          <div>
            <div className="text-base font-bold text-orange-100">{t.distTitle}</div>
            <div className="text-xs text-slate-400">{t.distSub}</div>
          </div>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-orange-400 transition-transform ${
              openAcc.dist ? 'rotate-180' : ''
            }`}
          />
        </button>

        <AnimatePresence initial={false}>
          {openAcc.dist && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-4 border-t border-slate-800/80 p-5">
                <ul className="space-y-1.5 text-xs leading-relaxed text-slate-300">
                  {t.live.map((line, i) => (
                    <li key={i}>• {line}</li>
                  ))}
                </ul>

                <div className="rounded-xl border border-orange-500/35 bg-orange-950/25 p-4">
                  <div className="text-xs font-semibold text-orange-300">{t.bansTitle}</div>
                  <ul className="mt-2 space-y-1 text-xs leading-relaxed text-orange-100/90">
                    {t.bans.map((b, i) => (
                      <li key={i}>• {b}</li>
                    ))}
                  </ul>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-right text-xs tabular-nums">
                    <caption className="bg-[#090e17] px-3 py-2 text-left text-[11px] text-slate-400">
                      {t.distCaption}
                    </caption>
                    <thead className="bg-slate-900 text-orange-200">
                      <tr>
                        {t.distHead.map((h, i) => (
                          <th
                            key={h}
                            className={`px-3 py-2 font-semibold whitespace-nowrap ${
                              i === 0 ? 'text-left' : 'text-right'
                            }`}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 bg-[#0b111e] font-mono">
                      {PRL_CM.map((row) => (
                        <tr key={row.k} className={row.k === 'le1' ? 'text-amber-300' : 'text-slate-300'}>
                          <td className="px-3 py-2 text-left whitespace-nowrap">
                            {row.k === 'le1' ? t.uLe1 : `${row.k} ${t.kv}`}
                          </td>
                          {row.d.map((val, j) => (
                            <td key={j} className="px-3 py-2 whitespace-nowrap">
                              {val}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="text-xs leading-relaxed text-slate-400">{t.distLegend}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Section 4: Emergency PAS Protocol */}
      <section className="overflow-hidden rounded-2xl border border-rose-500/40 bg-gradient-to-b from-rose-950/50 to-[#0f172a]">
        <div className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-rose-200">{t.sosTitle}</h2>
              <p className="mt-1 text-xs leading-relaxed text-rose-100/80">{t.sosLead}</p>
            </div>
            <a
              href="tel:112"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-rose-600 px-6 text-base font-bold text-white transition hover:bg-rose-500 whitespace-nowrap shrink-0"
            >
              <PhoneCall className="h-5 w-5" />
              {t.call}
            </a>
          </div>
          <p className="mt-2 text-[11px] text-rose-200/70">{t.callHint}</p>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {t.pas.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-rose-500/25 bg-black/25 p-4"
              >
                <div className="text-sm font-bold text-rose-300">{item.title}</div>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-200">
                  {item.points.map((pt, j) => (
                    <li key={j}>• {pt}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <p className="text-[11px] leading-relaxed text-slate-500">{t.foot}</p>
    </div>
  );
}
