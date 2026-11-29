'use client';

import { MotionConfig } from 'framer-motion';

/**
 * Re-mounts on every navigation, so each route fades in. Opacity only: a
 * transform here would turn the fixed Navbar into a non-fixed element.
 * MotionConfig makes every framer-motion animation honour "reduce motion".
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-1 flex-col animate-fade-in">{children}</div>
    </MotionConfig>
  );
}
