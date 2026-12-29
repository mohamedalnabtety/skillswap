import { useEffect, useState } from 'react';
import { api } from '../api.js';
import SkillsEditor from '../components/SkillsEditor.jsx';
import { useSession } from '../session.jsx';

const EMPTY_SKILLS = { teach: [], learn: [] };

export default function Profile() {
  const { user, setUser } = useSession();
  const [details, setDetails] = useState({ name: '', bio: '', location: '' });
  const [skills, setSkills] = useState(EMPTY_SKILLS);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    setDetails({ name: user.name, bio: user.bio, location: user.location });
    setSkills({ teach: user.teach, learn: user.learn });
  }, [user]);

  function update(field) {
    return (event) => setDetails({ ...details, [field]: event.target.value });
  }

  async function save(event) {
    event.preventDefault();
    setError('');
    setNote('');
    setBusy(true);

    try {
      const detailResult = await api.updateProfile(details);
      const skillResult = await api.saveSkills(skills);
      setUser({ ...detailResult.user, teach: skillResult.user.teach, learn: skillResult.user.learn });
      setNote('Saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <h1>Your page</h1>
      <p className="muted">
        This is what other members read before they write to you. Short and specific works best.
      </p>

      <form className="stack" onSubmit={save}>
        <label>
          Name
          <input type="text" value={details.name} onChange={update('name')} maxLength={60} required />
        </label>

        <label>
          Where you are
          <input
            type="text"
            value={details.location}
            onChange={update('location')}
            maxLength={60}
            placeholder="City or neighbourhood"
          />
        </label>

        <label>
          A few lines about you
          <textarea rows={4} value={details.bio} onChange={update('bio')} maxLength={400} />
          <span className="hint">{details.bio.length} of 400 characters</span>
        </label>

        <SkillsEditor value={skills} onChange={setSkills} />

        {error && <p className="error">{error}</p>}
        {note && <p className="note">{note}</p>}

        <button type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save my page'}
        </button>
      </form>
    </main>
  );
}
