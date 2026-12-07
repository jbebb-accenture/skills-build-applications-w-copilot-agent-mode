import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = {
  type: string;
  minutes: number;
  points: number;
};

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch(() => setError('Unable to load activities'));
  }, []);

  return (
    <section>
      <h2 className="h4">Activities</h2>
      {error && <p role="alert" className="alert alert-danger">{error}</p>}
      {!error && activities === null && <p role="status">Loading activities...</p>}
      {!error && activities !== null && activities.length === 0 && <p>No activities</p>}
      {!error && activities !== null && activities.length > 0 && (
        <ul className="list-group">
          {activities.map((activity, index) => (
            <li className="list-group-item" key={`${activity.type}-${activity.minutes}-${index}`}>
              {activity.type}: {activity.minutes} minutes, {activity.points} points
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
