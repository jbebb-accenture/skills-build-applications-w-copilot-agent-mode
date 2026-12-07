import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => setEntries(data.leaderboard))
      .catch(() => setError('Unable to load leaderboard'));
  }, []);

  return (
    <section>
      <h2 className="h4">Leaderboard</h2>
      {error && <p role="alert" className="alert alert-danger">{error}</p>}
      {!error && entries === null && <p role="status">Loading leaderboard...</p>}
      {!error && entries !== null && entries.length === 0 && <p>No leaderboard rankings</p>}
      {!error && entries !== null && entries.length > 0 && (
        <ol className="list-group list-group-numbered">
          {entries.map((entry) => (
            <li className="list-group-item" key={`${entry.rank}-${entry.teamName}`}>
              {entry.teamName}: {entry.totalPoints} points
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
