import React from 'react';
import { motion } from 'framer-motion';
import { SparklineChart } from './Chart';

const cardStyles = {
  yellow: {
    bg: 'var(--card-yellow)',
    icon: 'bg-yellow-400',
    text: '#92400e',
    sub: '#a16207'
  },
  pink: {
    bg: 'var(--card-pink)',
    icon: 'bg-pink-400',
    text: '#9d174d',
    sub: '#be185d'
  },
  green: {
    bg: 'var(--card-green)',
    icon: 'bg-green-400',
    text: '#14532d',
    sub: '#166534'
  },
  blue: {
    bg: 'var(--card-blue)',
    icon: 'bg-blue-400',
    text: '#1e3a5f',
    sub: '#1d4ed8'
  }
};

export default function StatsCard({ title, value, subtitle, icon, color, sparkData, trend }) {
  const style = cardStyles[color] || cardStyles.blue;

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(0,0,0,0.1)' }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl p-5 cursor-default relative overflow-hidden"
      style={{ background: style.bg, border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
    >
      {/* Background decoration */}
      <div
        className="absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-20"
        style={{ background: style.icon.replace('bg-', '') === 'yellow-400' ? '#fbbf24' : 'currentColor' }}
      />

      <div className="flex items-start justify-between mb-4 relative z-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: style.sub }}>
            {title}
          </p>
          <motion.p
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: 'spring' }}
            className="text-3xl font-bold"
            style={{ color: style.text }}
          >
            {value}
          </motion.p>
        </div>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
          style={{ background: 'rgba(255,255,255,0.6)' }}
        >
          {icon}
        </div>
      </div>

      {/* Sparkline */}
      {sparkData && (
        <div className="mb-3 relative z-10">
          <SparklineChart data={sparkData} color={style.text} />
        </div>
      )}

      {/* Subtitle */}
      <p className="text-xs font-medium relative z-10" style={{ color: style.sub }}>
        {trend && (
          <span className="mr-1">{trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%</span>
        )}
        {subtitle}
      </p>
    </motion.div>
  );
}
