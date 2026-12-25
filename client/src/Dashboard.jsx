
import { useEffect, useState } from 'react';

export default function Dashboard({ items }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch('/api/applications/stats')
      .then(res => (res.ok ? res.json() : null))
      .then(setStats)
      .catch(() => setStats(null));
  }, [items]);

  if (!stats) return null;

  const cards = [
    ['Total', stats.total],
    ['Interviews', stats.interview],
    ['Offers', stats.offer],
    ['Response rate', stats.responseRate + '%'],
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map(([label, value]) => (
        <div key={label} className="border rounded p-3">
          <p className="text-sm">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      ))}
    </div>
  );
}