import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from '../hooks/useApiResource.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const { data, loading, error } = useApiResource<{ activities: Activity[] }>('/api/activities');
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
