import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
import { useApiResource } from '../hooks/useApiResource.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
const loadLeaderboard = (path: string) => getJson<{ leaderboard: LeaderboardEntry[] }>(path);

export default function Leaderboard() {
  const { data, loading, error } = useApiResource('/api/leaderboard', loadLeaderboard);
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
