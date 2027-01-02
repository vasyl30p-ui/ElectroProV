import { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import type { Lang } from '../types';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

const PWA_TEXT: Record<
  Lang,
  {
    installBtn: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    close: string;
    offline: string;
  }
> = {
  ua: {
    installBtn: 'Встановити',
    iosTitle: 'Встановити на iPhone / iPad',
    iosStep1: 'Натисніть кнопку «Поділитися» у нижній панелі Safari.',
    iosStep2: 'Прокрутіть униз і виберіть «На екран «Домівка»».',
    close: 'Зрозуміло',
    offline: 'Офлайн-режим — працюють збережені дані',
  },
  es: {
    installBtn: 'Instalar',
    iosTitle: 'Instalar en iPhone / iPad',
    iosStep1: 'Pulsa el botón «Compartir» en la barra de Safari.',
    iosStep2: 'Desliza hacia abajo y pulsa «Añadir a pantalla de inicio».',
    close: 'Entendido',
    offline: 'Modo sin conexión — usando datos en caché',
  },
  en: {
    installBtn: 'Install',
    iosTitle: 'Install on iPhone / iPad',
    iosStep1: 'Tap the Share button in the Safari toolbar.',
    iosStep2: 'Scroll down and tap Add to Home Screen.',
    close: 'Got it',
    offline: 'Offline mode — cached data active',
  },
};

export function PWAInstallButton({ lang }: { lang: Lang }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const txt = PWA_TEXT[lang];

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-teal-400/50 bg-teal-400/15 px-2.5 text-xs font-semibold text-teal-200 transition hover:bg-teal-400/25 cursor-pointer"
        title={txt.installBtn}
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span className="hidden sm:inline">{txt.installBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-teal-400/45 bg-teal-400/10 px-2.5 text-xs font-semibold text-teal-200 transition hover:bg-teal-400/20 cursor-pointer"
          title={txt.installBtn}
        >
          <Download className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">{txt.installBtn}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-[#0f172a] p-5 text-slate-100 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-base font-bold">
                  <Share className="h-4 w-4 text-teal-300" />
                  <span>{txt.iosTitle}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={txt.close}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-sm text-slate-300">
                <li>1. {txt.iosStep1}</li>
                <li>2. {txt.iosStep2}</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-xl bg-teal-400 py-2 text-sm font-bold text-slate-950 transition hover:bg-teal-300 cursor-pointer"
              >
                {txt.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator({ lang }: { lang: Lang }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-3 z-40 flex items-center gap-2 rounded-xl border border-amber-400/50 bg-[#1c1608]/95 px-3 py-2 text-xs font-semibold text-amber-200 shadow-lg md:bottom-4">
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-400" />
      <span>{PWA_TEXT[lang].offline}</span>
    </div>
  );
}
