export function StatBar({ value, color, size = 'md' }) {
  const h = size === 'sm' ? 4 : 6;
  const bg = color || (value > 60 ? '#2ecc71' : value > 30 ? '#f1c40f' : '#e74c3c');
  return (
    <div style={{ background: '#0d1b2a', borderRadius: 3, height: h, overflow: 'hidden', flex: 1 }}>
      <div style={{ width: `${value}%`, height: '100%', background: bg, borderRadius: 3, transition: 'width .4s ease' }} />
    </div>
  );
}
