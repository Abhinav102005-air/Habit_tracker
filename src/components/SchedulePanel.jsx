import React from 'react';
import { motion } from 'framer-motion';
import { Clock, MoreVertical } from 'lucide-react';

const SCHEDULE_ITEMS = [
  { id: 1, time: '08:00 AM', title: 'Morning Workout & Stretch', type: 'pink' },
  { id: 2, time: '10:30 AM', title: 'Deep Work Session', type: 'blue' },
  { id: 3, time: '01:00 PM', title: 'Healthy Lunch Preparation', type: 'green' },
  { id: 4, time: '03:00 PM', title: 'Read 20 Pages', type: 'yellow' },
  { id: 5, time: '08:00 PM', title: 'Evening Reflection', type: 'blue' },
];

const TYPE_COLORS = {
  pink:   { bg: '#f5b8d0', border: '#e898bc', text: '#111111', marker: '#c8607a' },
  blue:   { bg: '#a8ccee', border: '#7ab5e0', text: '#111111', marker: '#4a8fc0' },
  green:  { bg: '#a8d5aa', border: '#80c083', text: '#111111', marker: '#3d8c40' },
  yellow: { bg: '#f5d97a', border: '#e8c84a', text: '#111111', marker: '#b89010' },
};

export default function SchedulePanel() {
  return (
    <div style={{
      background: '#f5f0e1',
      border: '1px solid #c8c4bb',
      borderRadius: '20px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      minHeight: '280px',
      overflow: 'hidden',
    }}>
      <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid #c8c4bb', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '14px', fontWeight: 700, color: '#111111', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <Clock size={15} style={{ color: '#555555' }} />
            Daily Schedule
          </h2>
          <p style={{ fontSize: '11px', color: '#888888', margin: '4px 0 0' }}>Your upcoming tasks for today</p>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '9px' }}>
        {SCHEDULE_ITEMS.map((item, i) => {
          const colorInfo = TYPE_COLORS[item.type];
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.01, x: -2 }}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: '12px',
                padding: '11px 12px', borderRadius: '12px',
                border: `1.5px solid ${colorInfo.border}`,
                background: colorInfo.bg,
                position: 'relative', overflow: 'hidden',
                transition: 'all 0.18s ease',
              }}
            >
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: colorInfo.marker, borderRadius: '2px' }} />
              <div style={{ paddingLeft: '4px', flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: colorInfo.marker, margin: '0 0 3px' }}>
                  {item.time}
                </p>
                <p style={{ fontSize: '13px', fontWeight: 600, color: '#111111', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.title}
                </p>
              </div>
              <button style={{ padding: '4px', borderRadius: '50%', background: 'transparent', border: 'none', cursor: 'pointer', color: '#888888', alignSelf: 'center' }}>
                <MoreVertical size={13} />
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
