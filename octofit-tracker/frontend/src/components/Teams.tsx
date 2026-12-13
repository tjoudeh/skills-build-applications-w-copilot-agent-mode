import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from '../hooks/useApiResource.js';

type Team = { name: string; mascot: string; members: string[] };

export default function Teams() {
  const { data, loading, error } = useApiResource<{ teams: Team[] }>('/api/teams');
  return (
    <CapabilityCard title="Teams" description="Manage teams and members." loading={loading} error={error}>
      {data?.teams.length ? (
        <ul>{data.teams.map((team) => (
          <li key={team.name}>{team.name} ({team.mascot}) - Members: {team.members.join(', ') || 'None'}</li>
        ))}</ul>
      ) : <p>No teams yet.</p>}
    </CapabilityCard>
  );
}
