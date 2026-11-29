'use client';

import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/*
 * The Safari mark: an "S" drawn as a route, from a pickup dot (green) to a
 * drop-off square, echoing the pickup/drop-off markers used in the booking UI.
 * Geometry lives on a 48x48 grid; keep it in sync with src/app/icon.svg.
 */
const ROUTE_PATH = 'M29.5 11 H20 A6.5 6.5 0 0 0 20 24 H28 A6.5 6.5 0 0 1 28 37 H18.5';
const ACCENT = '#10B981';

// The draw-in intro plays once per page load, not again on every client-side
// navigation (each page renders its own Navbar).
let introPlayed = false;
function markIntroPlayed() {
  introPlayed = true;
}

type Tone = 'light' | 'dark';

interface LogoMarkProps {
  size?: number;
  /** 'light' = white tile for dark backgrounds, 'dark' = black tile for light backgrounds. */
  tone?: Tone;
  /** Play the route draw-in animation on first mount. */
  animate?: boolean;
  className?: string;
}

export function LogoMark({ size = 36, tone = 'dark', animate = false, className }: LogoMarkProps) {
  const reduceMotion = useReducedMotion();
  const [play] = useState(() => animate && !introPlayed);
  useEffect(() => {
    if (play) markIntroPlayed();
  }, [play]);
  const intro = play && !reduceMotion;

  const tile = tone === 'light' ? '#FFFFFF' : '#000000';
  const ink = tone === 'light' ? '#000000' : '#FFFFFF';
  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="Safari"
      className={className}
    >
      <motion.rect
        width="48"
        height="48"
        rx="13"
        fill={tile}
        initial={intro ? { scale: 0.6, opacity: 0, rotate: -12 } : false}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      />
      <motion.circle
        cx="34.5"
        cy="11"
        r="3.4"
        fill={ACCENT}
        initial={intro ? { scale: 0 } : false}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 500, damping: 18 }}
      />
      <motion.path
        d={ROUTE_PATH}
        fill="none"
        stroke={ink}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={intro ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.3, duration: 0.8, ease }}
      />
      <motion.rect
        x="10.25"
        y="33.75"
        width="6.5"
        height="6.5"
        rx="1.4"
        fill={ink}
        initial={intro ? { scale: 0 } : false}
        animate={{ scale: 1 }}
        transition={{ delay: 1.05, type: 'spring', stiffness: 500, damping: 18 }}
      />
    </svg>
  );
}

interface LogoProps extends LogoMarkProps {
  /** Wordmark font size in px. */
  textSize?: number;
}

/** Mark + "safari" wordmark lockup. */
export function Logo({ size = 34, tone = 'dark', animate = false, textSize = 28, className = '' }: LogoProps) {
  const reduceMotion = useReducedMotion();
  const [playWordmark] = useState(() => animate && !introPlayed);
  const intro = playWordmark && !reduceMotion;

  return (
    <span className={`group inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark
        size={size}
        tone={tone}
        animate={animate}
        className="transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-105"
      />
      <motion.span
        className="font-semibold leading-none tracking-[-0.045em]"
        style={{ fontSize: textSize }}
        initial={intro ? { opacity: 0, x: -8 } : false}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.45, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        safari
      </motion.span>
    </span>
  );
}
