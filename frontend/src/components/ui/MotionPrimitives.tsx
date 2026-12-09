'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

interface LiveCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
  onClick?: () => void;
  tilt?: boolean;
}

/**
 * Floating "live" card with spring lift, soft rose shadow, gold border glow,
 * and subtle mouse-tracking 3D tilt (respects prefers-reduced-motion).
 */
export const LiveCard: React.FC<LiveCardProps> = ({
  children,
  className = '',
  style,
  id,
  onClick,
  tilt = true,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [transformStyle, setTransformStyle] = useState<string>('');
  const [glowPos, setGlowPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!tilt || prefersReduced || !cardRef.current) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return;

    const rect = cardRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;

    const rotateY = (relX - 0.5) * 6;
    const rotateX = (0.5 - relY) * 6;

    setTransformStyle(
      `perspective(900px) translateY(-6px) scale(1.015) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`
    );
    setGlowPos({ x: relX * 100, y: relY * 100, active: true });
  };

  const handleMouseLeave = () => {
    setTransformStyle('');
    setGlowPos((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={cardRef}
      id={id}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`live-card ${className}`}
      style={{
        ...style,
        transform: transformStyle || undefined,
        position: 'relative',
        overflow: style?.overflow || 'hidden',
      }}
    >
      {glowPos.active && !prefersReduced && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: `radial-gradient(280px circle at ${glowPos.x}% ${glowPos.y}%, rgba(251, 191, 36, 0.14), rgba(244, 114, 182, 0.08) 45%, transparent 75%)`,
            zIndex: 0,
          }}
        />
      )}
      <div style={{ position: 'relative', zIndex: 1, height: '100%' }}>{children}</div>
    </div>
  );
};

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Scroll-triggered reveal animation that respects prefers-reduced-motion.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delay = 0,
  className = '',
  style,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.48, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      style={style as React.ComponentProps<typeof motion.div>['style']}
    >
      {children}
    </motion.div>
  );
};

interface AnimatedCounterProps {
  target: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
}

/**
 * Smooth numeric counter triggered when scrolled into view.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  target,
  suffix = '',
  prefix = '',
  durationMs = 1100,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [value, setValue] = useState<number>(prefersReduced ? target : 0);

  useEffect(() => {
    if (!isInView) return;
    if (prefersReduced) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, target, durationMs, prefersReduced]);

  return (
    <span ref={ref} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {prefix}
      {value.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
};

interface BrochureSectionHeaderProps {
  number?: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
}

/**
 * Brochure-aligned section header with gold bar accent and diamond ornaments.
 */
export const BrochureSectionHeader: React.FC<BrochureSectionHeaderProps> = ({
  number,
  eyebrow,
  title,
  subtitle,
  align = 'center',
}) => {
  return (
    <div style={{ textAlign: align, marginBottom: '2.25rem' }}>
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'var(--surface)',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-pill)',
          padding: '0.32rem 1rem',
          marginBottom: '0.85rem',
          fontFamily: 'var(--font-sans)',
          fontSize: '0.75rem',
          fontWeight: 800,
          color: 'var(--burgundy)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        {number && (
          <span
            style={{
              background: 'linear-gradient(135deg, #FBBF24, #B45309)',
              color: '#FFFFFF',
              padding: '0.1rem 0.45rem',
              borderRadius: '999px',
              fontSize: '0.7rem',
            }}
          >
            {number}
          </span>
        )}
        <span>{eyebrow}</span>
      </div>

      <h2
        className={align === 'left' ? 'section-bar' : undefined}
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)',
          fontWeight: 700,
          color: 'var(--burgundy)',
          lineHeight: 1.2,
          marginBottom: '0.5rem',
        }}
      >
        {title}
      </h2>

      {align === 'center' && (
        <div className="diamond-divider" aria-hidden="true">
          <span>◆ ◆ ◆</span>
        </div>
      )}

      {subtitle && (
        <p
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '1.05rem',
            color: 'var(--muted)',
            maxWidth: align === 'center' ? '740px' : 'none',
            margin: align === 'center' ? '0 auto' : 0,
            lineHeight: 1.65,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
