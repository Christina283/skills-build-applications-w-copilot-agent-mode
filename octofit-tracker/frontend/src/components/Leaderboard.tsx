import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => setEntries(data.leaderboard))
      .catch(() => setError('Unable to load leaderboard'));
  }, []);
  if (error) return <CapabilityCard title="Leaderboard" description="Compare team point totals." alert={error} />;
  if (entries === null) return <CapabilityCard title="Leaderboard" description="Compare team point totals." />;
  if (!entries.length) return <CapabilityCard title="Leaderboard" description="Compare team point totals." empty="No leaderboard rankings found" />;
  return <section className="card h-100"><div className="card-body"><h2 className="h4">Leaderboard</h2><ol>{entries.map((entry) => <li key={entry.rank}>{entry.teamName}: {entry.totalPoints} points</li>)}</ol></div></section>;
}
