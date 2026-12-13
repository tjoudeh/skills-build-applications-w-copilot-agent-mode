import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from '../hooks/useApiResource.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const { data, loading, error } = useApiResource<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard');
  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals." loading={loading} error={error}>
      {data?.leaderboard.length ? (
        <ol>{data.leaderboard.map((entry) => (
          <li key={entry.teamName}>{entry.teamName}: {entry.totalPoints} points</li>
        ))}</ol>
      ) : <p>No leaderboard scores yet.</p>}
    </CapabilityCard>
  );
}
