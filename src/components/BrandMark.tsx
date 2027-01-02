import { useState } from 'react';
import { Zap } from 'lucide-react';

interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 34 }: BrandMarkProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="flex shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400 border border-sky-500/30"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <Zap className="h-5 w-5" strokeWidth={2.2} />
      </div>
    );
  }

  return (
    <img
      src={`${import.meta.env.BASE_URL}electroprov-icon.png`}
      alt="ElectroProV"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="shrink-0 rounded-lg object-cover ring-1 ring-slate-700/80"
      style={{ width: size, height: size }}
    />
  );
}
