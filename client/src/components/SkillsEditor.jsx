import { useState } from 'react';

const LEVELS = ['beginner', 'comfortable', 'advanced'];

function SkillList({ title, hint, items, onChange }) {
  const [draft, setDraft] = useState('');

  function addSkill(event) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    if (items.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      setDraft('');
      return;
    }
    onChange([...items, { name, level: 'comfortable' }]);
    setDraft('');
  }

  function removeSkill(name) {
    onChange(items.filter((item) => item.name !== name));
  }

  function changeLevel(name, level) {
    onChange(items.map((item) => (item.name === name ? { ...item, level } : item)));
  }

  return (
    <div className="skill-column">
      <h3>{title}</h3>
      <p className="muted small">{hint}</p>

      <ul className="chips">
        {items.length === 0 && <li className="muted small">Nothing here yet.</li>}
        {items.map((item) => (
          <li key={item.name} className="chip">
            <span>{item.name}</span>
            <select
              aria-label={`Level for ${item.name}`}
              value={item.level}
              onChange={(event) => changeLevel(item.name, event.target.value)}
            >
              {LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
            <button type="button" className="chip-remove" onClick={() => removeSkill(item.name)}>
              remove
            </button>
          </li>
        ))}
      </ul>

      <form className="inline-form" onSubmit={addSkill}>
        <input
          type="text"
          value={draft}
          maxLength={40}
          placeholder="Add a skill"
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit">Add</button>
      </form>
    </div>
  );
}

export default function SkillsEditor({ value, onChange }) {
  return (
    <div className="skill-grid">
      <SkillList
        title="I can teach"
        hint="Things you know well enough to walk someone through."
        items={value.teach}
        onChange={(teach) => onChange({ ...value, teach })}
      />
      <SkillList
        title="I want to learn"
        hint="Be specific. This is what the matching looks at."
        items={value.learn}
        onChange={(learn) => onChange({ ...value, learn })}
      />
    </div>
  );
}
