import { useState } from 'react';
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  MessageSquareText,
  Send,
} from 'lucide-react';
import type { Lang } from '../types';
import { UI } from '../data/uiStrings';

const WEB3FORMS_KEY = 'c4de6477-d281-437e-b6d8-fe1d21b49fd6';

interface FeedbackModuleProps {
  lang: Lang;
  onBack: () => void;
}

export function FeedbackModule({ lang, onBack }: FeedbackModuleProps) {
  const t = UI[lang].feedback;

  const [topic, setTopic] = useState<'idea' | 'term' | 'bug'>('idea');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'empty'>('idle');

  const topicLabel =
    topic === 'idea' ? t.opt1 : topic === 'term' ? t.opt2 : t.opt3;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setStatus('empty');
      return;
    }

    setStatus('sending');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `ElectroProV: ${topicLabel}`,
          message: trimmed,
        }),
      });
      if (!res.ok) throw new Error('Request failed');
      const data = await res.json();
      if (data && data.success === false) throw new Error('Submission rejected');
      setStatus('sent');
      setMessage('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-800 bg-[#0f172a] px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-600 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        {UI[lang].backHome}
      </button>

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/15 text-sky-400">
          <MessageSquareText className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">{t.title}</h1>
          <p className="text-sm text-slate-400">{t.sub}</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-5 sm:p-6"
      >
        <label className="block">
          <span className="text-xs font-medium text-slate-300">{t.lblType}</span>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value as 'idea' | 'term' | 'bug')}
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
          >
            <option value="idea">{t.opt1}</option>
            <option value="term">{t.opt2}</option>
            <option value="bug">{t.opt3}</option>
          </select>
        </label>

        <label className="block">
          <span className="text-xs font-medium text-slate-300">{t.lblMsg}</span>
          <textarea
            rows={5}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (status === 'empty') setStatus('idle');
            }}
            placeholder={t.placeholder}
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
          />
        </label>

        {status === 'sent' && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-3 text-xs text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t.sent}</span>
          </div>
        )}
        {(status === 'error' || status === 'empty') && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{status === 'empty' ? t.empty : t.error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={status === 'sending'}
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-60 cursor-pointer"
        >
          {status === 'sending' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t.sending}
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              {t.send}
            </>
          )}
        </button>

        <p className="text-[11px] text-slate-500">{t.privacyNote}</p>
      </form>
    </div>
  );
}
