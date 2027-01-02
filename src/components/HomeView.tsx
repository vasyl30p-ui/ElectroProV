import { motion } from 'framer-motion';
import { ArrowUpRight, MessageSquareText } from 'lucide-react';
import type { Lang, ScreenId } from '../types';
import { UI } from '../data/uiStrings';
import {
  AnimatedBuilderIcon,
  AnimatedCalcIcon,
  AnimatedDictIcon,
  AnimatedEarthIcon,
  AnimatedEvIcon,
  AnimatedLedIcon,
  AnimatedNormsIcon,
  AnimatedPanelIcon,
  AnimatedSafetyIcon,
} from './AnimatedIcons';

interface HomeViewProps {
  lang: Lang;
  onNavigate: (screen: ScreenId) => void;
  activeCircuits: number;
  totalCircuits: number;
  prlCompleted: number;
  termsCount: number;
}

interface GlowBlock {
  id: ScreenId;
  title: string;
  desc: string;
  meta: string;
  icon: React.ReactNode;
  className: string;
  glowColor: string;
  glowEdge: string;
  iconStyle: string;
  titleColor: string;
  span?: 'wide';
}

const handleSpotlightMove = (e: React.PointerEvent<HTMLButtonElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;
  e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`);
  e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`);
};

export function HomeView({
  lang,
  onNavigate,
  activeCircuits,
  totalCircuits,
  prlCompleted,
  termsCount,
}: HomeViewProps) {
  const t = UI[lang];

  const blocks: GlowBlock[] = [
    {
      id: 'sim',
      title: t.cards.sim.title,
      desc: t.cards.sim.desc,
      meta: 'IGA · SPD · ID · BOM',
      icon: <AnimatedPanelIcon className="h-7 w-7" />,
      className:
        'bg-gradient-to-br from-[#0e2038] via-[#0b1628] to-[#09111f] border-sky-500/35 hover:border-sky-400/80 shadow-[0_0_24px_-10px_rgba(56,189,248,0.45)]',
      glowColor: 'rgba(56, 189, 248, 0.24)',
      glowEdge: 'rgba(56, 189, 248, 0.85)',
      iconStyle:
        'bg-sky-500/15 text-sky-300 border-sky-400/40 shadow-[0_0_18px_-4px_rgba(56,189,248,0.6)]',
      titleColor: 'text-sky-200',
    },
    {
      id: 'calc',
      title: t.cards.calc.title,
      desc: t.cards.calc.desc,
      meta: 'Cu/Al · B/C/D · Zs · ΔU',
      icon: <AnimatedCalcIcon className="h-7 w-7" />,
      className:
        'bg-gradient-to-br from-[#0a2433] via-[#0a1826] to-[#09111f] border-cyan-500/35 hover:border-cyan-400/80 shadow-[0_0_24px_-10px_rgba(34,211,238,0.45)]',
      glowColor: 'rgba(34, 211, 238, 0.24)',
      glowEdge: 'rgba(34, 211, 238, 0.85)',
      iconStyle:
        'bg-cyan-500/15 text-cyan-300 border-cyan-400/40 shadow-[0_0_18px_-4px_rgba(34,211,238,0.6)]',
      titleColor: 'text-cyan-200',
    },
    {
      id: 'rebt',
      title: t.cards.rebt.title,
      desc: t.cards.rebt.desc,
      meta: 'ITC-BT-17–27',
      icon: <AnimatedNormsIcon className="h-7 w-7" />,
      className:
        'bg-gradient-to-br from-[#161b38] via-[#101428] to-[#09111f] border-indigo-500/35 hover:border-indigo-400/80 shadow-[0_0_24px_-10px_rgba(129,140,248,0.4)]',
      glowColor: 'rgba(129, 140, 248, 0.24)',
      glowEdge: 'rgba(129, 140, 248, 0.8)',
      iconStyle:
        'bg-indigo-500/15 text-indigo-300 border-indigo-400/40 shadow-[0_0_18px_-4px_rgba(129,140,248,0.55)]',
      titleColor: 'text-indigo-200',
    },
    {
      id: 'dict',
      title: t.cards.dict.title,
      desc: t.cards.dict.desc,
      meta: `${termsCount} UA / ES / EN`,
      icon: <AnimatedDictIcon className="h-7 w-7" />,
      className:
        'bg-gradient-to-br from-[#101e36] via-[#0d1627] to-[#09111f] border-blue-500/35 hover:border-blue-400/80 shadow-[0_0_24px_-10px_rgba(96,165,250,0.4)]',
      glowColor: 'rgba(96, 165, 250, 0.22)',
      glowEdge: 'rgba(96, 165, 250, 0.8)',
      iconStyle:
        'bg-blue-500/15 text-blue-300 border-blue-400/40 shadow-[0_0_18px_-4px_rgba(96,165,250,0.55)]',
      titleColor: 'text-blue-200',
    },
    {
      id: 'led',
      title: t.cards.led.title,
      desc: t.cards.led.desc,
      meta: '5–230 V · 29',
      icon: <AnimatedLedIcon className="h-7 w-7" />,
      className:
        'bg-gradient-to-br from-[#3a2608] via-[#1b150c] to-[#0f172a] border-amber-400/45 hover:border-amber-300/90 shadow-[0_0_28px_-8px_rgba(250,204,21,0.4)]',
      glowColor: 'rgba(250, 204, 21, 0.26)',
      glowEdge: 'rgba(250, 204, 21, 0.9)',
      iconStyle:
        'bg-amber-500/20 text-amber-300 border-amber-400/50 shadow-[0_0_20px_-4px_rgba(250,204,21,0.7)]',
      titleColor: 'text-amber-200',
    },
    {
      id: 'builder',
      title: t.cards.builder.title,
      desc: t.cards.builder.desc,
      meta: '2700–6500K · RGB',
      icon: <AnimatedBuilderIcon className="h-7 w-7" />,
      className:
        'bg-gradient-to-br from-[#0b2f38] via-[#0e1b24] to-[#0f172a] border-teal-400/45 hover:border-teal-300/90 shadow-[0_0_28px_-8px_rgba(45,212,191,0.4)]',
      glowColor: 'rgba(45, 212, 191, 0.26)',
      glowEdge: 'rgba(45, 212, 191, 0.9)',
      iconStyle:
        'bg-teal-500/20 text-teal-300 border-teal-400/50 shadow-[0_0_20px_-4px_rgba(45,212,191,0.7)]',
      titleColor: 'text-teal-200',
    },
    {
      id: 'earth',
      title: t.cards.earth.title,
      desc: t.cards.earth.desc,
      meta: 'ITC-BT-18 · TN / TT / IT',
      icon: <AnimatedEarthIcon className="h-7 w-7" />,
      className:
        'bg-gradient-to-br from-[#063326] via-[#0b1f1c] to-[#0f172a] border-emerald-400/45 hover:border-emerald-300/90 shadow-[0_0_28px_-8px_rgba(16,185,129,0.42)]',
      glowColor: 'rgba(16, 185, 129, 0.26)',
      glowEdge: 'rgba(52, 211, 153, 0.9)',
      iconStyle:
        'bg-emerald-500/20 text-emerald-300 border-emerald-400/50 shadow-[0_0_20px_-4px_rgba(16,185,129,0.7)]',
      titleColor: 'text-emerald-200',
      span: 'wide',
    },
    {
      id: 'ev',
      title:
        lang === 'es'
          ? 'EV y Balance 3-F'
          : lang === 'en'
            ? 'EV & 3-Ph Balance'
            : 'EV і баланс фаз',
      desc:
        lang === 'es'
          ? 'Wallbox ITC-BT-52, cargas L1/L2/L3 y corriente de neutro'
          : lang === 'en'
            ? 'Wallbox ITC-BT-52, L1/L2/L3 loads and neutral current'
            : 'Wallbox ITC-BT-52, перекіс L1/L2/L3 та струм нейтралі',
      meta: 'ITC-BT-52 · 3.7–22 kW',
      icon: <AnimatedEvIcon className="h-7 w-7" />,
      className:
        'bg-gradient-to-br from-[#1f2f08] via-[#131d0c] to-[#0f172a] border-lime-400/45 hover:border-lime-300/90 shadow-[0_0_28px_-8px_rgba(163,230,53,0.42)]',
      glowColor: 'rgba(163, 230, 53, 0.24)',
      glowEdge: 'rgba(190, 242, 100, 0.9)',
      iconStyle:
        'bg-lime-500/20 text-lime-300 border-lime-400/50 shadow-[0_0_20px_-4px_rgba(163,230,53,0.7)]',
      titleColor: 'text-lime-200',
      span: 'wide',
    },
    {
      id: 'safety',
      title: t.cards.safety.title,
      desc: t.cards.safety.desc,
      meta: 'RD 614/2001 · 112',
      icon: <AnimatedSafetyIcon className="h-7 w-7" />,
      className:
        'bg-gradient-to-br from-[#3b150c] via-[#1f1312] to-[#0f172a] border-orange-400/45 hover:border-orange-300/90 shadow-[0_0_28px_-8px_rgba(249,115,22,0.42)]',
      glowColor: 'rgba(249, 115, 22, 0.26)',
      glowEdge: 'rgba(251, 146, 60, 0.9)',
      iconStyle:
        'bg-orange-500/20 text-orange-300 border-orange-400/50 shadow-[0_0_20px_-4px_rgba(249,115,22,0.7)]',
      titleColor: 'text-orange-200',
      span: 'wide',
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Compact glowing top summary strip */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="ep-glow-card rounded-2xl border border-sky-500/25 bg-[#0c1424]/95 px-4 py-4 sm:px-6 sm:py-5"
        style={
          {
            '--glow-color': 'rgba(56, 189, 248, 0.16)',
            '--glow-edge': 'rgba(56, 189, 248, 0.7)',
          } as React.CSSProperties
        }
      >
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-sky-400">
              ElectroProV · REBT Spain · UNE-HD 60364
            </p>
            <h1 className="mt-0.5 text-lg font-bold tracking-tight text-slate-50 sm:text-2xl">
              {t.subtitle}
            </h1>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-slate-800/80 pt-3 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <div>
              <div className="font-mono text-lg font-bold text-sky-300 tabular-nums sm:text-xl">
                {activeCircuits}
                <span className="text-xs font-medium text-slate-500">/{totalCircuits}</span>
              </div>
              <div className="text-[11px] text-slate-400">{t.homeStats.circuitsActive}</div>
            </div>
            <div>
              <div className="font-mono text-lg font-bold text-orange-300 tabular-nums sm:text-xl">
                {prlCompleted}
                <span className="text-xs font-medium text-slate-500">/5</span>
              </div>
              <div className="text-[11px] text-slate-400">{t.homeStats.prlChecked}</div>
            </div>
            <div>
              <div className="font-mono text-lg font-bold text-emerald-300 tabular-nums sm:text-xl">
                {termsCount}
              </div>
              <div className="text-[11px] text-slate-400">{t.homeStats.termsCount}</div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Main backlit glowing blocks grid */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-3">
        {blocks.slice(0, 6).map((block, i) => (
          <motion.button
            key={block.id}
            type="button"
            onClick={() => onNavigate(block.id)}
            onPointerMove={handleSpotlightMove}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.045 * i, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
            style={
              {
                '--glow-color': block.glowColor,
                '--glow-edge': block.glowEdge,
              } as React.CSSProperties
            }
            className={`ep-glow-card group flex h-full min-h-[168px] flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 sm:min-h-[188px] sm:p-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${block.className}`}
          >
            <div className="relative z-10 w-full">
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-110 sm:h-14 sm:w-14 ${block.iconStyle}`}
                >
                  {block.icon}
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400/70 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
              </div>

              <h2
                className={`mt-4 text-[15px] font-bold tracking-tight sm:text-lg ${block.titleColor}`}
              >
                {block.title}
              </h2>
              <p className="mt-1 text-xs leading-snug text-slate-300/85 sm:text-sm sm:leading-relaxed">
                {block.desc}
              </p>
            </div>

            <div className="relative z-10 mt-3.5 border-t border-white/10 pt-2.5 font-mono text-[11px] font-medium text-slate-300/75">
              {block.meta}
            </div>
          </motion.button>
        ))}
      </div>

      {/* Wide backlit bottom blocks: Earthing, EV/3-Phase & PRL */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
        {blocks.slice(6).map((block, i) => (
          <motion.button
            key={block.id}
            type="button"
            onClick={() => onNavigate(block.id)}
            onPointerMove={handleSpotlightMove}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.28 + 0.06 * i, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            style={
              {
                '--glow-color': block.glowColor,
                '--glow-edge': block.glowEdge,
              } as React.CSSProperties
            }
            className={`ep-glow-card group flex items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200 sm:p-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              i === 2 ? 'sm:col-span-2 lg:col-span-1' : ''
            } ${block.className}`}
          >
            <div
              className={`relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-110 ${block.iconStyle}`}
            >
              {block.icon}
            </div>
            <div className="relative z-10 min-w-0 flex-1">
              <div className="font-mono text-[11px] font-medium text-slate-300/80">
                {block.meta}
              </div>
              <h2 className={`mt-0.5 text-base font-bold tracking-tight sm:text-lg ${block.titleColor}`}>
                {block.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300/85 sm:text-sm">
                {block.desc}
              </p>
            </div>
            <ArrowUpRight className="relative z-10 h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
          </motion.button>
        ))}
      </div>

      {/* Feedback glowing bar */}
      <button
        type="button"
        onClick={() => onNavigate('feedback')}
        onPointerMove={handleSpotlightMove}
        style={
          {
            '--glow-color': 'rgba(56, 189, 248, 0.18)',
            '--glow-edge': 'rgba(56, 189, 248, 0.6)',
          } as React.CSSProperties
        }
        className="ep-glow-card flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl border border-dashed border-sky-400/45 bg-[#0d1729]/90 px-4 py-3 text-sm font-semibold text-sky-300 transition hover:border-sky-300/80 hover:text-sky-200 cursor-pointer"
      >
        <MessageSquareText className="relative z-10 h-4 w-4" />
        <span className="relative z-10">{t.homeStats.feedbackCta}</span>
      </button>
    </div>
  );
}
