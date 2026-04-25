import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, LayoutList, Star, TrendingUp } from 'lucide-react';
import { useHabits } from '../context/HabitContext';

const PILL_COLORS = [
  { bg: '#f5d97a', shadow: 'rgba(0,0,0,0.10)', text: '#111111', border: '#e8c84a' },
  { bg: '#f5b8d0', shadow: 'rgba(0,0,0,0.10)', text: '#111111', border: '#e898bc' },
  { bg: '#a8d5aa', shadow: 'rgba(0,0,0,0.10)', text: '#111111', border: '#80c083' },
  { bg: '#a8ccee', shadow: 'rgba(0,0,0,0.10)', text: '#111111', border: '#7ab5e0' },
];

/* ─── Floating Hover Detail Panel ─── */
function HoverDetailPanel({ habit, anchorRect, colorIndex }) {
  if (!habit || !anchorRect) return null;

  const color = PILL_COLORS[colorIndex % PILL_COLORS.length];
  const PANEL_W = 272;
  const PANEL_H = 260;

  // Default: right of the item. Flip left if no room.
  let left = anchorRect.right + 14;
  if (left + PANEL_W > window.innerWidth - 12) {
    left = anchorRect.left - PANEL_W - 14;
  }

  // Vertically align with the item, but clamp to viewport
  let top = anchorRect.top;
  if (top + PANEL_H > window.innerHeight - 12) {
    top = window.innerHeight - PANEL_H - 12;
  }
  if (top < 12) top = 12;

  return (
    <motion.div
      initial={{ opacity: 0, x: 8, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 6, scale: 0.97 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      style={{
        position: 'fixed',
        left,
        top,
        width: PANEL_W,
        zIndex: 9999,
        background: '#f5f0e1',
        border: '1.5px solid #c8c4bb',
        borderRadius: '16px',
        boxShadow: '0 16px 48px rgba(0,0,0,0.16)',
        padding: '18px',
        pointerEvents: 'none',
      }}
    >
      {/* Habit header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
        <div style={{
          width: '42px', height: '42px', borderRadius: '11px',
          background: color.bg, border: `1.5px solid ${color.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '20px', flexShrink: 0,
        }}>
          {habit.emoji}
        </div>
        <div style={{ minWidth: 0 }}>
          <h3 style={{
            fontSize: '14px', fontWeight: 700, color: '#111111',
            margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {habit.name}
          </h3>
          <span style={{
            fontSize: '11px', color: '#666666',
            background: '#e4dfd0', borderRadius: '6px',
            padding: '2px 8px', display: 'inline-block', marginTop: '4px',
          }}>
            {habit.category}
          </span>
        </div>
      </div>

      {/* Mini stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
        <div style={{ background: '#a8d5aa', border: '1px solid #80c083', borderRadius: '11px', padding: '10px' }}>
          <Star size={13} style={{ color: '#111111', marginBottom: '5px' }} />
          <p style={{ fontSize: '17px', fontWeight: 700, color: '#111111', margin: 0, lineHeight: 1 }}>92%</p>
          <p style={{ fontSize: '10px', color: '#444444', margin: '3px 0 0' }}>Completion</p>
        </div>
        <div style={{ background: '#a8ccee', border: '1px solid #7ab5e0', borderRadius: '11px', padding: '10px' }}>
          <TrendingUp size={13} style={{ color: '#111111', marginBottom: '5px' }} />
          <p style={{ fontSize: '17px', fontWeight: 700, color: '#111111', margin: 0, lineHeight: 1 }}>14d</p>
          <p style={{ fontSize: '10px', color: '#444444', margin: '3px 0 0' }}>Best Streak</p>
        </div>
      </div>

      {/* Mini bar chart — last 7 days */}
      <p style={{
        fontSize: '10px', fontWeight: 700, textTransform: 'uppercase',
        letterSpacing: '0.08em', color: '#888888', margin: '0 0 7px',
      }}>
        Last 7 days
      </p>
      <div style={{
        display: 'flex', alignItems: 'flex-end', gap: '4px', height: '44px',
        background: '#ede8d8', borderRadius: '10px', padding: '6px 8px 4px',
      }}>
        {[60, 80, 40, 100, 70, 90, 50].map((val, i) => (
          <div key={i} style={{
            flex: 1,
            height: `${val}%`,
            background: '#2a2a2a',
            opacity: 0.18 + (i * 0.10),
            borderRadius: '3px 3px 0 0',
          }} />
        ))}
      </div>
    </motion.div>
  );
}

/* ─── Main ListPanel ─── */
export default function ListPanel() {
  const { tables } = useHabits();
  const [hoveredHabit, setHoveredHabit] = useState(null);
  const [anchorRect, setAnchorRect]     = useState(null);
  const [hoverIdx, setHoverIdx]         = useState(0);

  const habits = (tables || []).flatMap(t =>
    (t.habits || []).map(h => ({ ...h, category: t.name }))
  );

  return (
    <>
      {/* ─── Card ─── */}
      <div
        style={{
          background: '#f5f0e1',
          border: '1px solid #c8c4bb',
          borderRadius: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          minHeight: '400px',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid #c8c4bb' }}>
          <h2 style={{
            fontSize: '14px', fontWeight: 700, color: '#111111',
            display: 'flex', alignItems: 'center', gap: '8px', margin: 0,
          }}>
            <LayoutList size={16} style={{ color: '#555555' }} />
            Active Habits
          </h2>
          <p style={{ fontSize: '11px', color: '#888888', margin: '4px 0 0' }}>
            Hover to see details
          </p>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '9px' }}>
          {habits.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Sparkles size={22} style={{ color: '#888888', display: 'block', margin: '0 auto 8px' }} />
              <p style={{ fontSize: '13px', color: '#666666' }}>No habits found</p>
            </div>
          ) : (
            habits.map((item, i) => {
              const color     = PILL_COLORS[i % PILL_COLORS.length];
              const isHovered = hoveredHabit?.id === item.id;

              return (
                <motion.div
                  key={item.id}
                  whileTap={{ scale: 0.98 }}
                  onMouseEnter={(e) => {
                    setHoveredHabit(item);
                    setAnchorRect(e.currentTarget.getBoundingClientRect());
                    setHoverIdx(i);
                  }}
                  onMouseLeave={() => {
                    setHoveredHabit(null);
                    setAnchorRect(null);
                  }}
                  style={{
                    cursor: 'default',
                    padding: '13px 14px',
                    borderRadius: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '11px',
                    background: isHovered ? color.bg : `${color.bg}b0`,
                    border: `1.5px solid ${isHovered ? color.border : color.border + '80'}`,
                    boxShadow: isHovered ? `0 4px 14px ${color.shadow}` : 'none',
                    transform: isHovered ? 'scale(1.02)' : 'scale(1)',
                    transition: 'all 0.18s ease',
                  }}
                >
                  {/* Emoji */}
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '9px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '17px', flexShrink: 0,
                    background: 'rgba(255,255,255,0.55)',
                  }}>
                    {item.emoji}
                  </div>

                  {/* Text */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{
                      fontSize: '13px', fontWeight: 700, color: '#111111',
                      margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {item.name}
                    </h3>
                    <p style={{
                      fontSize: '11px', color: '#666666', margin: '2px 0 0',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {item.category}
                    </p>
                  </div>

                  {/* Dot indicator */}
                  <div style={{
                    width: '7px', height: '7px', borderRadius: '50%',
                    background: color.border, flexShrink: 0,
                  }} />
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* ─── Floating hover panel (fixed, above everything) ─── */}
      <AnimatePresence>
        {hoveredHabit && anchorRect && (
          <HoverDetailPanel
            key={hoveredHabit.id}
            habit={hoveredHabit}
            anchorRect={anchorRect}
            colorIndex={hoverIdx}
          />
        )}
      </AnimatePresence>
    </>
  );
}
