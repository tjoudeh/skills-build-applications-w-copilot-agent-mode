import { CapabilityCard } from './CapabilityCard.js';
import { useState } from 'react';
import { getJson } from '../api/client.js';
import { useApiResource } from '../hooks/useApiResource.js';

type Workout = { title: string; focus?: string; minutes?: number; difficulty?: string; reason?: string };
const loadSuggestions = (path: string) => getJson<{ suggestions: Workout[] }>(path);

export default function Workouts() {
  const [email, setEmail] = useState('mona@example.com');
  const [requestedEmail, setRequestedEmail] = useState('mona@example.com');
  const { data, loading, error } = useApiResource(
    `/api/workouts/suggestions/${encodeURIComponent(requestedEmail)}`,
    loadSuggestions,
  );

  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loading={loading}
      error={error}
      controls={
        <form className="mb-3" onSubmit={(event) => { event.preventDefault(); setRequestedEmail(email.trim()); }}>
          <label className="form-label" htmlFor="workout-user-email">User email</label>
          <div className="d-flex gap-2">
            <input
              className="form-control"
              id="workout-user-email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <button className="btn btn-primary" type="submit">Get suggestions</button>
          </div>
        </form>
      }
    >
      {data?.suggestions.length ? (
        <ul>{data.suggestions.map((workout) => (
          <li key={workout.title}>
            <strong>{workout.title}</strong>
            {workout.focus && <> - {workout.focus}</>}
            {workout.minutes !== undefined && <> - {workout.minutes} minutes</>}
            {workout.difficulty && <> - {workout.difficulty}</>}
            {workout.reason && <p>{workout.reason}</p>}
          </li>
        ))}</ul>
      ) : <p>No workout suggestions available.</p>}
    </CapabilityCard>
  );
}
