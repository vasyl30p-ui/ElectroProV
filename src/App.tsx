import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  Calculator,
  Home,
  Lightbulb,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { Lang, ScreenId } from './types';
import { DICT_TERMS } from './data/content';
import { UI } from './data/uiStrings';
import { BrandMark } from './components/BrandMark';
import { HomeView } from './components/HomeView';
import {
  INITIAL_PANEL_STATE,
  PanelSimulator,
  type PanelState,
} from './components/PanelSimulator';
import { RebtCalculator } from './components/RebtCalculator';
import { EarthModule } from './components/EarthModule';
import { LedReference } from './components/LedReference';
import { LedBuilder } from './components/LedBuilder';
import { RebtStandards } from './components/RebtStandards';
import { SafetyModule } from './components/SafetyModule';
import { DictionaryModule } from './components/DictionaryModule';
import { FeedbackModule } from './components/FeedbackModule';
import { EvBalanceModule } from './components/EvBalanceModule';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

const LANG_STORAGE_KEY = 'electroprov_lang';
const PRL_STORAGE_KEY = 'electroprov_prl_steps';

function loadInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ua' || saved === 'es' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  return 'ua';
}

function loadInitialPrl(): boolean[] {
  try {
    const saved = localStorage.getItem(PRL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length === 5) {
        return parsed.map(Boolean);
      }
    }
  } catch {
    // ignore storage errors
  }
  return [false, false, false, false, false];
}

export default function App() {
  const [lang, setLang] = useState<Lang>(loadInitialLang);
  const [screen, setScreen] = useState<ScreenId>('home');
  const [panel, setPanel] = useState<PanelState>(INITIAL_PANEL_STATE);
  const [prlChecked, setPrlChecked] = useState<boolean[]>(loadInitialPrl);

  const t = UI[lang];

  useEffect(() => {
    document.documentElement.lang = lang === 'ua' ? 'uk' : lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(PRL_STORAGE_KEY, JSON.stringify(prlChecked));
    } catch {
      // ignore
    }
  }, [prlChecked]);

  const navigate = (next: ScreenId) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeCircuits = panel.iga
    ? (['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'] as Array<keyof PanelState>).filter(
        (k) => panel[k]
      ).length
    : 0;

  const prlCompleted = prlChecked.filter(Boolean).length;

  const builderNavLabel =
    lang === 'es' ? 'Monta LED' : lang === 'en' ? 'Build LED' : 'Зібрати LED';
  const builderShortLabel =
    lang === 'es' ? 'Crear' : lang === 'en' ? 'Build' : 'Зібрати';

  const navItems: Array<{ id: ScreenId; label: string; glow?: boolean }> = [
    { id: 'sim', label: t.nav.sim },
    { id: 'calc', label: t.nav.calc },
    { id: 'ev', label: 'EV / 3-F' },
    { id: 'led', label: t.nav.led },
    { id: 'builder', label: builderNavLabel, glow: true },
    { id: 'rebt', label: t.nav.rebt },
    { id: 'safety', label: t.nav.safety },
  ];

  const calcShortLabel = lang === 'es' ? 'Cálc.' : lang === 'en' ? 'Calc' : 'Кальк.';

  const mobileTabs: Array<{ id: ScreenId; label: string; icon: React.ReactNode; glow?: boolean }> = [
    { id: 'home', label: t.nav.home, icon: <Home className="h-5 w-5" /> },
    { id: 'sim', label: t.nav.sim, icon: <Zap className="h-5 w-5" /> },
    { id: 'calc', label: calcShortLabel, icon: <Calculator className="h-5 w-5" /> },
    { id: 'led', label: t.nav.led, icon: <Lightbulb className="h-5 w-5" /> },
    { id: 'builder', label: builderShortLabel, icon: <Sparkles className="h-5 w-5" />, glow: true },
    { id: 'safety', label: t.nav.safety, icon: <ShieldAlert className="h-5 w-5" /> },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col">
        {/* Clean 3-zone top bar */}
        <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090e17]/85 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6">
            {/* Zone 1: Brand mark */}
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex shrink-0 items-center gap-2.5 text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap cursor-pointer"
            >
              <BrandMark size={30} />
              <span>ElectroProV</span>
            </button>

            {/* Zone 2: Single-line nav links (desktop) */}
            <nav className="hidden items-center gap-3 lg:gap-5 md:flex">
              {navItems.map((item) => {
                const active = screen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`relative inline-flex items-center gap-1.5 py-1 text-xs lg:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      item.glow
                        ? active
                          ? 'text-teal-300'
                          : 'text-teal-300/90 hover:text-amber-200'
                        : active
                          ? 'text-sky-400'
                          : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {item.glow && (
                      <span
                        className="ep-led-menu-dot h-2 w-2 rounded-full bg-gradient-to-tr from-teal-300 to-amber-300"
                        aria-hidden="true"
                      />
                    )}
                    {item.label}
                    {active && (
                      <motion.span
                        layoutId="ep-nav-underline"
                        className={`absolute inset-x-0 -bottom-[2px] h-0.5 rounded-full ${
                          item.glow ? 'bg-teal-400 shadow-[0_0_10px_#2dd4bf]' : 'bg-sky-400'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: In-app PWA install button + Language segmented switcher */}
            <div className="flex shrink-0 items-center gap-2">
              <PWAInstallButton lang={lang} />
              <div
                role="group"
                aria-label="Language"
                className="flex shrink-0 items-center rounded-lg border border-slate-800 bg-[#0f172a] p-0.5"
              >
                {(['ua', 'es', 'en'] as Lang[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`min-h-[30px] rounded-md px-2.5 text-xs font-bold uppercase transition whitespace-nowrap cursor-pointer ${
                      lang === code
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={screen}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {screen === 'home' && (
                <HomeView
                  lang={lang}
                  onNavigate={navigate}
                  activeCircuits={activeCircuits}
                  totalCircuits={8}
                  prlCompleted={prlCompleted}
                  termsCount={DICT_TERMS.length}
                />
              )}
              {screen === 'sim' && (
                <PanelSimulator
                  lang={lang}
                  panel={panel}
                  setPanel={setPanel}
                  onBack={() => navigate('home')}
                />
              )}
              {screen === 'calc' && (
                <RebtCalculator lang={lang} onBack={() => navigate('home')} />
              )}
              {screen === 'earth' && (
                <EarthModule lang={lang} onBack={() => navigate('home')} />
              )}
              {screen === 'led' && (
                <LedReference lang={lang} onBack={() => navigate('home')} />
              )}
              {screen === 'builder' && (
                <LedBuilder lang={lang} onBack={() => navigate('home')} />
              )}
              {screen === 'rebt' && (
                <RebtStandards lang={lang} onBack={() => navigate('home')} />
              )}
              {screen === 'safety' && (
                <SafetyModule
                  lang={lang}
                  checked={prlChecked}
                  onToggleStep={(idx) =>
                    setPrlChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                  }
                  onResetSteps={() => setPrlChecked([false, false, false, false, false])}
                  onBack={() => navigate('home')}
                />
              )}
              {screen === 'dict' && (
                <DictionaryModule lang={lang} onBack={() => navigate('home')} />
              )}
              {screen === 'ev' && (
                <EvBalanceModule lang={lang} onBack={() => navigate('home')} />
              )}
              {screen === 'feedback' && (
                <FeedbackModule lang={lang} onBack={() => navigate('home')} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-800/90 bg-[#090e17]/92 backdrop-blur-md md:hidden"
        >
          <div className="grid h-16 grid-cols-6 items-center">
            {mobileTabs.map((tab) => {
              const active = screen === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigate(tab.id)}
                  className={`relative flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                    tab.glow
                      ? active
                        ? 'text-teal-300'
                        : 'text-teal-300/80 hover:text-amber-200'
                      : active
                        ? 'text-sky-400'
                        : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <span className="relative">
                    {tab.icon}
                    {tab.glow && (
                      <span
                        className="ep-led-menu-dot absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-amber-300"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span className="truncate max-w-[56px]">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <OfflineIndicator lang={lang} />
      </div>
    </MotionConfig>
  );
}
