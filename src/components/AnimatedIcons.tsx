import { motion } from 'framer-motion';

interface IconProps {
  className?: string;
}

/** Animated panel busbar / breaker icon */
export function AnimatedPanelIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="3" width="20" height="22" rx="3.5" stroke="currentColor" strokeWidth="1.7" strokeOpacity="0.85" />
      <line x1="8" y1="8" x2="20" y2="8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="ep-current-flow" />
      <motion.rect
        x="8"
        y="12"
        width="5"
        height="8"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="1.5"
        animate={{ opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.rect
        x="15"
        y="12"
        width="5"
        height="8"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="1.5"
        animate={{ opacity: [1, 0.55, 1] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.line
        x1="10.5"
        y1="14.5"
        x2="10.5"
        y2="17.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        animate={{ y: [0, -1, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.line
        x1="17.5"
        y1="14.5"
        x2="17.5"
        y2="17.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        animate={{ y: [0, 1, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}

/** Animated AC sine wave + precision meter icon */
export function AnimatedCalcIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect x="3.5" y="4.5" width="21" height="19" rx="3.5" stroke="currentColor" strokeWidth="1.7" strokeOpacity="0.85" />
      <line x1="6.5" y1="14" x2="21.5" y2="14" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="2 2" />
      <motion.path
        d="M6.5 14 C8.8 7.5, 11.7 7.5, 14 14 C16.3 20.5, 19.2 20.5, 21.5 14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        animate={{ pathLength: [0.35, 1, 0.35], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}

/** Animated blueprint / REBT norm book icon */
export function AnimatedNormsIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path d="M5 6.5 C5 5, 6.2 4, 7.8 4 H21 V22.5 H7.8 C6.2 22.5, 5 21.5, 5 20 Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <line x1="8.5" y1="22.5" x2="21" y2="22.5" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.6" />
      <motion.line
        x1="9.5"
        y1="9.5"
        x2="17.5"
        y2="9.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        animate={{ scaleX: [0.7, 1, 0.7] }}
        style={{ originX: '9.5px' }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.line
        x1="9.5"
        y1="13.5"
        x2="16.5"
        y2="13.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        animate={{ scaleX: [1, 0.65, 1] }}
        style={{ originX: '9.5px' }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <path d="M13 18 L15.5 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeOpacity="0.6" />
    </svg>
  );
}

/** Animated trilingual signal / dictionary icon */
export function AnimatedDictIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="5" width="14" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="10" y="12" width="14" height="11" rx="2.5" fill="#0f172a" stroke="currentColor" strokeWidth="1.7" />
      <motion.line
        x1="13.5"
        y1="16"
        x2="20.5"
        y2="16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        animate={{ opacity: [0.45, 1, 0.45] }}
        transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.line
        x1="13.5"
        y1="19.5"
        x2="18.5"
        y2="19.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        animate={{ opacity: [1, 0.45, 1] }}
        transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}

/** Animated glowing LED bulb icon */
export function AnimatedLedIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <motion.g
        animate={{ opacity: [0.35, 1, 0.35], scale: [0.95, 1.04, 0.95] }}
        style={{ originX: '14px', originY: '12px' }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <line x1="14" y1="2.5" x2="14" y2="4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <line x1="5.5" y1="6" x2="7" y2="7.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <line x1="22.5" y1="6" x2="21" y2="7.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <line x1="4" y1="13" x2="6" y2="13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <line x1="22" y1="13" x2="24" y2="13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </motion.g>
      <path
        d="M10.5 18.5 C10.5 16.5 8.5 15.3 8.5 12.2 A5.5 5.5 0 1 1 19.5 12.2 C19.5 15.3 17.5 16.5 17.5 18.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="10.8" y1="21.5" x2="17.2" y2="21.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="11.8" y1="24.2" x2="16.2" y2="24.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Animated LED builder / precision gear + diode strip icon */
export function AnimatedBuilderIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="9.5" width="22" height="9" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
      {[7.5, 14, 20.5].map((cx, i) => (
        <motion.circle
          key={cx}
          cx={cx}
          cy="14"
          r="2"
          fill="currentColor"
          animate={{ opacity: [0.25, 1, 0.25], scale: [0.8, 1.15, 0.8] }}
          style={{ originX: `${cx}px`, originY: '14px' }}
          transition={{ duration: 1.8, delay: i * 0.28, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </svg>
  );
}

/** Animated grounding / earthing electrode radiating waves */
export function AnimatedEarthIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <line x1="14" y1="3.5" x2="14" y2="12.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <motion.line
        x1="5.5"
        y1="13"
        x2="22.5"
        y2="13"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        animate={{ opacity: [0.55, 1, 0.55] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.line
        x1="8.5"
        y1="17.8"
        x2="19.5"
        y2="17.8"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 2, delay: 0.22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.line
        x1="11.5"
        y1="22.6"
        x2="16.5"
        y2="22.6"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 2, delay: 0.44, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}

/** Animated PRL high-voltage protection shield */
export function AnimatedSafetyIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 3 L23 6.8 V13.6 C23 19.2 18.9 23.4 14 25 C9.1 23.4 5 19.2 5 13.6 V6.8 L14 3 Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <motion.path
        d="M15.2 8.2 L10.8 14.5 H14 L12.8 19.8 L17.2 13.5 H14 L15.2 8.2 Z"
        fill="currentColor"
        animate={{ opacity: [0.5, 1, 0.5], scale: [0.95, 1.05, 0.95] }}
        style={{ originX: '14px', originY: '14px' }}
        transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}

/** Animated EV charging & 3-phase balance icon */
export function AnimatedEvIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="5" width="14" height="18" rx="3" stroke="currentColor" strokeWidth="1.7" />
      <motion.path
        d="M12.2 9.5 L8.6 14.5 H11.4 L10.2 19 L13.8 14 H11 L12.2 9.5 Z"
        fill="currentColor"
        animate={{ opacity: [0.55, 1, 0.55] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <path
        d="M18 11 H20.5 C22.2 11 23 12 23 13.8 V19.5 C23 21 22 22 20.5 22"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="ep-current-flow"
      />
      <motion.circle
        cx="23"
        cy="8.5"
        r="2"
        fill="currentColor"
        animate={{ opacity: [0.35, 1, 0.35], scale: [0.85, 1.15, 0.85] }}
        style={{ originX: '23px', originY: '8.5px' }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}

