import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useSession } from '../session.jsx';

export default function Home() {
  const { user } = useSession();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.stats().then(setStats).catch(() => setStats(null));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-sky" aria-hidden="true">
          <span className="cloud one" />
          <span className="cloud two" />
          <span className="cloud three" />
          <span className="grain" />
        </div>

        <div className="hero-copy">
          <p className="eyebrow">A quiet place to trade knowledge</p>
          <h1>
            Somebody out there
            <br />
            wants what you know.
          </h1>
          <p className="lede">
            SkillSwap is for people who would rather teach than pay. Say what you can offer, say what
            you would like to pick up, and we will point you at the members whose lists fit yours.
          </p>
          <p className="hero-actions">
            {user ? (
              <>
                <Link className="button" to="/matches">
                  See who fits
                </Link>
                <Link className="text-link" to="/profile">
                  Update your skills
                </Link>
              </>
            ) : (
              <>
                <Link className="button" to="/register">
                  Join with your email
                </Link>
                <Link className="text-link" to="/login">
                  I already have an account
                </Link>
              </>
            )}
          </p>
        </div>
      </section>

      <main className="home-body">
      <section className="strip">
        <h2>How it works</h2>
        <ol className="steps">
          <li>
            <strong>List both sides.</strong> Three skills you can teach, three you want to learn. Honest
            is better than impressive.
          </li>
          <li>
            <strong>Read the suggestions.</strong> The matching page shows why each person came up, not
            just a number.
          </li>
          <li>
            <strong>Write to them.</strong> One message, a real question, and you are swapping.
          </li>
        </ol>
      </section>

      {stats && stats.mostWanted.length > 0 && (
        <section className="strip">
          <h2>What people here want to learn</h2>
          <p className="muted small">
            If one of these is already yours, you will not be short of offers.
          </p>
          <ul className="wanted-list">
            {stats.mostWanted.slice(0, 6).map((skill) => (
              <li key={skill.name}>
                {skill.name}
                <span className="muted small"> · {skill.members} waiting</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="strip closing">
        <h2>One rule</h2>
        <p>
          Everyone here is a person with an evening job, a lecture in the morning and maybe a guitar
          they do not play enough. Reply when you say you will, and keep it kind.
        </p>
      </section>
      </main>
    </>
  );
}
