import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
import { useApiResource } from '../hooks/useApiResource.js';

type Team = { name: string; mascot: string; members: string[] };
const loadTeams = (path: string) => getJson<{ teams: Team[] }>(path);

export default function Teams() {
  const { data, loading, error } = useApiResource('/api/teams', loadTeams);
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
