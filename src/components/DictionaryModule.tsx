import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronDown, Languages, Search } from 'lucide-react';
import type { Lang } from '../types';
import { DICT_TERMS } from '../data/content';
import { UI } from '../data/uiStrings';

interface DictionaryModuleProps {
  lang: Lang;
  onBack: () => void;
}

export function DictionaryModule({ lang, onBack }: DictionaryModuleProps) {
  const t = UI[lang].dict;
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<number | null>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DICT_TERMS.map((term, idx) => ({ term, idx }));
    return DICT_TERMS.map((term, idx) => ({ term, idx })).filter(
      ({ term }) =>
        term.ua.toLowerCase().includes(q) ||
        term.es.toLowerCase().includes(q) ||
        term.en.toLowerCase().includes(q) ||
        term.info[lang].toLowerCase().includes(q)
    );
  }, [query, lang]);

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
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/15 text-blue-400">
          <Languages className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            {t.title} ({DICT_TERMS.length})
          </h1>
          <p className="text-xs text-slate-400">UA · ES · EN</p>
        </div>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full rounded-xl border border-slate-800 bg-[#0f172a] py-3 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-6 text-center text-sm text-slate-400">
          {t.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map(({ term, idx }) => {
            const isOpen = expanded === idx;
            const main = lang === 'es' ? term.es : lang === 'en' ? term.en : term.ua;
            const mainCode = lang.toUpperCase();
            const second = lang === 'es' ? { code: 'UA', text: term.ua } : { code: 'ES', text: term.es };
            const third = lang === 'en' ? { code: 'UA', text: term.ua } : { code: 'EN', text: term.en };

            return (
              <div
                key={idx}
                className={`overflow-hidden rounded-xl border transition-colors ${
                  isOpen
                    ? 'border-sky-500/45 bg-[#0f172a]'
                    : 'border-slate-800 bg-[#0f172a]/80 hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start justify-between gap-3 p-4 text-left cursor-pointer"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-slate-500">
                        {mainCode}
                      </span>
                      <span className="text-sm font-bold text-slate-100">{main}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-sky-400">
                      <span className="font-mono text-[10px] text-slate-500">{second.code}</span>
                      <span>{second.text}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono text-[10px] text-slate-500">{third.code}</span>
                      <span>{third.text}</span>
                    </div>
                  </div>
                  <ChevronDown
                    className={`mt-1 h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                      isOpen ? 'rotate-180 text-sky-400' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-slate-800/80 bg-[#090e17] px-4 py-3 text-xs leading-relaxed text-slate-300">
                        {term.info[lang]}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
