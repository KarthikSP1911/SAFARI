'use client';

import React from 'react';
import { motion, type Variants } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

const group: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/** Fades and slides its content up the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      variants={item}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

/** Container whose <RevealItem> children reveal one after another. */
export function RevealGroup({ children, className }: Omit<RevealProps, 'delay'>) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      variants={group}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({ children, className }: Omit<RevealProps, 'delay'>) {
  return (
    <motion.div className={className} variants={item}>
      {children}
    </motion.div>
  );
}
