import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; mascot?: string; members: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch(() => setError('Unable to load teams'));
  }, []);
  if (error) return <CapabilityCard title="Teams" description="Manage teams and members." alert={error} />;
  if (teams === null) return <CapabilityCard title="Teams" description="Manage teams and members." />;
  if (!teams.length) return <CapabilityCard title="Teams" description="Manage teams and members." empty="No teams found" />;
  return <section className="card h-100"><div className="card-body"><h2 className="h4">Teams</h2><ul>{teams.map((team, index) => <li key={index}>{team.name}{team.mascot ? ` - ${team.mascot}` : ''}</li>)}</ul></div></section>;
}
