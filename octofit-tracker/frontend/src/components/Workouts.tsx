import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Suggestion = {
  title: string;
  reason?: string;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ suggestions: Suggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setSuggestions(data.suggestions))
      .catch(() => setError('Unable to load workout suggestions'));
  }, []);

  return (
    <section>
      <h2 className="h4">Workout suggestions</h2>
      {error && <p role="alert" className="alert alert-danger">{error}</p>}
      {!error && suggestions === null && <p role="status">Loading workout suggestions...</p>}
      {!error && suggestions !== null && suggestions.length === 0 && <p>No workout suggestions</p>}
      {!error && suggestions !== null && suggestions.length > 0 && (
        <ul className="list-group">
          {suggestions.map((suggestion, index) => (
            <li className="list-group-item" key={`${suggestion.title}-${index}`}>
              {suggestion.title}
              {suggestion.reason && <small className="d-block text-muted">{suggestion.reason}</small>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
