import { Link } from 'react-router-dom';

function names(list) {
  return list.join(', ');
}

function relationship(match) {
  if (match.mutual) return 'a straight swap';
  if (match.iWantFromThem.length > 0 || match.theyWantFromMe.length > 0) return 'one way for now';
  return 'learning the same thing';
}

export default function MatchCard({ match }) {
  return (
    <article className="match">
      <header>
        <h3>
          <Link to={`/messages/${match.id}`}>{match.name}</Link>
        </h3>
        <p className="muted small">
          {match.location || 'Somewhere it is'} · {relationship(match)}
        </p>
      </header>

      {match.bio && <p className="match-bio">{match.bio}</p>}

      <dl className="reasons">
        {match.iWantFromThem.length > 0 && (
          <div>
            <dt>They can teach you</dt>
            <dd>{names(match.iWantFromThem)}</dd>
          </div>
        )}
        {match.theyWantFromMe.length > 0 && (
          <div>
            <dt>They want to learn</dt>
            <dd>{names(match.theyWantFromMe)}</dd>
          </div>
        )}
        {match.sharedGoals.length > 0 && (
          <div>
            <dt>You are both learning</dt>
            <dd>{names(match.sharedGoals)}</dd>
          </div>
        )}
      </dl>

      <p className="match-links">
        <Link to={`/messages/${match.id}`}>Send a message</Link>
      </p>
    </article>
  );
}
