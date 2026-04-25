import React from 'react';
import { motion } from 'framer-motion';
import { SparklineChart } from './Chart';
import { TrendingUp, TrendingDown } from 'lucide-react';

const CARD_THEMES = {
  yellow: {
    gradient: '#f5d97a',
    accent: '#111111',
    accentSoft: 'rgba(0,0,0,0.08)',
    text: '#111111',
    sub: '#444444',
    shape: '#e8c84a',
    shadow: 'rgba(0,0,0,0.10)'
  },
  pink: {
    gradient: '#f5b8d0',
    accent: '#111111',
    accentSoft: 'rgba(0,0,0,0.08)',
    text: '#111111',
    sub: '#444444',
    shape: '#e898bc',
    shadow: 'rgba(0,0,0,0.10)'
  },
  green: {
    gradient: '#a8d5aa',
    accent: '#111111',
    accentSoft: 'rgba(0,0,0,0.08)',
    text: '#111111',
    sub: '#444444',
    shape: '#80c083',
    shadow: 'rgba(0,0,0,0.10)'
  },
  blue: {
    gradient: '#a8ccee',
    accent: '#111111',
    accentSoft: 'rgba(0,0,0,0.08)',
    text: '#111111',
    sub: '#444444',
    shape: '#7ab5e0',
    shadow: 'rgba(0,0,0,0.10)'
  }
};

export default function StatsCard({ title, value, subtitle, icon, color, sparkData, trend }) {
  const theme = CARD_THEMES[color] || CARD_THEMES.blue;

  return (
    <motion.div
      whileHover={{ y: -6, boxShadow: `0 20px 48px ${theme.shadow}` }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="w-full rounded-2xl p-5 cursor-default relative overflow-hidden select-none"
      style={{
        background: theme.gradient,
        boxShadow: `0 4px 20px ${theme.shadow}`
      }}
    >
      {/* Abstract background blobs */}
      <div
        className="absolute -right-5 -top-5 w-24 h-24 rounded-full opacity-25 pointer-events-none"
        style={{ background: theme.shape, filter: 'blur(16px)' }}
      />
      <div
        className="absolute -right-2 -bottom-6 w-16 h-16 rounded-full opacity-15 pointer-events-none"
        style={{ background: theme.accent, filter: 'blur(12px)' }}
      />

      {/* Top: Icon + Trend */}
      <div className="flex items-start justify-between mb-3 relative z-10">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
          style={{ background: 'rgba(255,255,255,0.65)', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        >
          {icon}
        </div>

        {trend != null && (
          <div
            className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold"
            style={{ background: 'rgba(255,255,255,0.55)', color: '#111111' }}
          >
            {trend > 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      {/* Value */}
      <motion.p
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
        className="text-3xl font-extrabold tracking-tight mb-0.5 relative z-10"
        style={{ color: theme.text }}
      >
        {value}
      </motion.p>

      {/* Title */}
      <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-2 relative z-10 truncate" style={{ color: theme.sub }}>
        {title}
      </p>

      {/* Sparkline */}
      {sparkData && (
        <div className="mb-2 relative z-10">
          <SparklineChart data={sparkData} color={theme.accent} />
        </div>
      )}

      {/* Subtitle */}
      <p className="text-xs font-medium relative z-10" style={{ color: theme.sub }}>
        {subtitle}
      </p>
    </motion.div>
  );
}
