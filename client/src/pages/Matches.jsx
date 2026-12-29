import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import MatchCard from '../components/MatchCard.jsx';
import { useSession } from '../session.jsx';

export default function Matches() {
  const { user } = useSession();
  const [matches, setMatches] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .matches()
      .then((data) => setMatches(data.matches))
      .catch((err) => setError(err.message));
  }, []);

  const hasSkills = user && (user.teach.length > 0 || user.learn.length > 0);

  return (
    <main>
      <h1>People whose lists meet yours</h1>

      {!hasSkills && (
        <p className="note">
          Your skill lists are empty, so there is nothing to compare. <Link to="/profile">Fill them in</Link>{' '}
          and come back.
        </p>
      )}

      {error && <p className="error">{error}</p>}

      {matches === null && !error && <p className="muted">Looking through the members…</p>}

      {matches && matches.length === 0 && hasSkills && (
        <p className="muted">
          Nobody lines up right now. Add another skill or two to your lists and check again later.
        </p>
      )}

      {matches && matches.map((match) => <MatchCard key={match.id} match={match} />)}
    </main>
  );
}
