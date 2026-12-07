import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch(() => setError('Unable to load activities'));
  }, []);

  if (error) return <CapabilityCard title="Activities" description="Track student activity minutes and points." alert={error} />;
  if (activities === null) return <CapabilityCard title="Activities" description="Track student activity minutes and points." />;
  if (!activities.length) return <CapabilityCard title="Activities" description="Track student activity minutes and points." empty="No activities found" />;

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Activities</h2>
        <ul>{activities.map((activity, index) => <li key={index}>{activity.type}: {activity.minutes} minutes, {activity.points} points</li>)}</ul>
      </div>
    </section>
  );
}
