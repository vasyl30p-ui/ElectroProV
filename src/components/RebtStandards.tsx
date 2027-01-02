import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, BookMarked, ExternalLink } from 'lucide-react';
import type { Lang } from '../types';
import { REBT_RULES } from '../data/content';
import { UI } from '../data/uiStrings';
import { renderRichLines } from '../lib/text';

interface RebtStandardsProps {
  lang: Lang;
  onBack: () => void;
}

export function RebtStandards({ lang, onBack }: RebtStandardsProps) {
  const t = UI[lang].rebt;
  const [selectedZone, setSelectedZone] = useState('z0');

  const activeZone = t.zones.find((z) => z.id === selectedZone) ?? t.zones[0];

  const wireColors = [
    { name: lang === 'es' ? 'Fase' : lang === 'en' ? 'Phase' : 'Фаза', hex: '#0f172a', stroke: '#475569', note: 'Negro / Marrón / Gris' },
    { name: lang === 'es' ? 'Neutro' : lang === 'en' ? 'Neutral' : 'Нуль', hex: '#0ea5e9', stroke: '#38bdf8', note: 'Azul claro' },
    { name: lang === 'es' ? 'Tierra (PE)' : lang === 'en' ? 'Earth (PE)' : 'Земля (PE)', hex: 'linear-gradient(135deg,#facc15 50%,#10b981 50%)', stroke: '#10b981', note: 'Amarillo-verde' },
  ];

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
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-400">
          <BookMarked className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">{t.title}</h1>
          <p className="text-sm text-slate-400">{t.lead}</p>
        </div>
      </div>

      {/* Interactive Bathroom Safety Zones Diagram */}
      <div className="rounded-2xl border border-indigo-500/30 bg-[#0f172a]/90 p-5">
        <h2 className="text-sm font-semibold text-indigo-300">{t.bathTitle}</h2>
        <p className="mt-1 text-xs text-slate-400">{t.bathHint}</p>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <svg
              viewBox="0 0 420 220"
              className="w-full rounded-xl border border-slate-800 bg-[#090e17]"
              role="img"
              aria-label={t.bathTitle}
            >
              {/* Outside Zone */}
              <rect
                x="265"
                y="18"
                width="140"
                height="184"
                rx="6"
                onClick={() => setSelectedZone('out')}
                className="cursor-pointer transition-opacity"
                fill={selectedZone === 'out' ? '#10b98133' : '#1e293b55'}
                stroke={selectedZone === 'out' ? '#34d399' : '#334155'}
                strokeWidth="2"
              />
              <text x="335" y="106" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">
                {t.zones[3].name}
              </text>
              <text x="335" y="122" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="monospace">
                &gt; 60 cm
              </text>

              {/* Zone 2 */}
              <rect
                x="175"
                y="18"
                width="86"
                height="184"
                rx="6"
                onClick={() => setSelectedZone('z2')}
                className="cursor-pointer transition-opacity"
                fill={selectedZone === 'z2' ? '#f59e0b38' : '#1e293b77'}
                stroke={selectedZone === 'z2' ? '#fbbf24' : '#475569'}
                strokeWidth="2"
              />
              <text x="218" y="106" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">
                {t.zones[2].name}
              </text>
              <text x="218" y="122" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                60 cm
              </text>

              {/* Zone 1 */}
              <rect
                x="18"
                y="18"
                width="153"
                height="122"
                rx="6"
                onClick={() => setSelectedZone('z1')}
                className="cursor-pointer transition-opacity"
                fill={selectedZone === 'z1' ? '#f9731644' : '#1e293b99'}
                stroke={selectedZone === 'z1' ? '#fb923c' : '#475569'}
                strokeWidth="2"
              />
              <text x="95" y="76" textAnchor="middle" fill="#fed7aa" fontSize="12" fontWeight="700">
                {t.zones[1].name}
              </text>
              <text x="95" y="92" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                h ≤ 2.25 m · IPX4
              </text>

              {/* Zone 0 (Tub/Shower basin) */}
              <rect
                x="18"
                y="144"
                width="153"
                height="58"
                rx="8"
                onClick={() => setSelectedZone('z0')}
                className="cursor-pointer transition-opacity"
                fill={selectedZone === 'z0' ? '#0ea5e955' : '#0c4a6e66'}
                stroke={selectedZone === 'z0' ? '#38bdf8' : '#0284c7'}
                strokeWidth="2"
              />
              <text x="95" y="170" textAnchor="middle" fill="#e0f2fe" fontSize="12" fontWeight="700">
                {t.zones[0].name}
              </text>
              <text x="95" y="186" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontFamily="monospace">
                12 V SELV · IPX7
              </text>
            </svg>
          </div>

          <div className="flex flex-col justify-between gap-3 lg:col-span-5">
            <div className="grid grid-cols-2 gap-1.5">
              {t.zones.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZone(z.id)}
                  className={`min-h-[36px] rounded-lg border px-2.5 text-xs font-semibold transition cursor-pointer ${
                    selectedZone === z.id
                      ? 'border-indigo-400 bg-indigo-500/20 text-white'
                      : 'border-slate-800 bg-[#090e17] text-slate-400 hover:border-slate-600'
                  }`}
                >
                  {z.name}
                </button>
              ))}
            </div>

            <motion.div
              key={activeZone.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-1 rounded-xl border border-slate-800 bg-[#090e17] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-100">{activeZone.name}</h3>
                <span className="font-mono text-xs font-semibold text-sky-400">
                  {activeZone.ip}
                </span>
              </div>
              <div className="mt-1 text-xs font-medium text-amber-300">{activeZone.limit}</div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{activeZone.detail}</p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Visual Wire Color Swatches (ITC-BT-19) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {wireColors.map((w) => (
          <div
            key={w.name}
            className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#0f172a]/85 p-3.5"
          >
            <span
              className="h-7 w-7 shrink-0 rounded-full border"
              style={{ background: w.hex, borderColor: w.stroke }}
            />
            <div>
              <div className="text-sm font-semibold text-slate-100">{w.name}</div>
              <div className="text-xs text-slate-400">{w.note}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Official REBT Rule Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {REBT_RULES.map((rule) => (
          <article
            key={rule.code}
            className="rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-5"
          >
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-sky-400">
              <span>{rule.code}</span>
              {rule.code === 'Fuente oficial' && <ExternalLink className="h-3.5 w-3.5" />}
            </div>
            <h2 className="mt-1 text-base font-bold text-slate-100">{rule.title[lang]}</h2>
            <div className="mt-3 border-t border-slate-800/80 pt-3 text-sm leading-relaxed text-slate-300">
              {renderRichLines(rule.body[lang])}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
