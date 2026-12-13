import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
import { useApiResource } from '../hooks/useApiResource.js';

type Activity = { type: string; minutes: number; points: number };
const loadActivities = (path: string) => getJson<{ activities: Activity[] }>(path);

export default function Activities() {
  const { data, loading, error } = useApiResource('/api/activities', loadActivities);
  return (
    <CapabilityCard title="Activities" description="Track student activity minutes and points." loading={loading} error={error}>
      {data?.activities.length ? (
        <ul>{data.activities.map((activity, index) => (
          <li key={`${activity.type}-${index}`}>{activity.type}: {activity.minutes} minutes, {activity.points} points</li>
        ))}</ul>
      ) : <p>No activities yet.</p>}
    </CapabilityCard>
  );
}
