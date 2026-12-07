import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Suggestion = { title: string; reason: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ suggestions: Suggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setSuggestions(data.suggestions))
      .catch(() => setError('Unable to load workout suggestions'));
  }, []);
  if (error) return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." alert={error} />;
  if (suggestions === null) return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." />;
  if (!suggestions.length) return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." empty="No workout suggestions found" />;
  return <section className="card h-100"><div className="card-body"><h2 className="h4">Workout suggestions</h2><ul>{suggestions.map((suggestion, index) => <li key={index}><strong>{suggestion.title}</strong>{suggestion.reason ? ` - ${suggestion.reason}` : ''}</li>)}</ul></div></section>;
}
