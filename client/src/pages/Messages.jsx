import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { formatWhen } from '../format.js';
import { useSession } from '../session.jsx';

const POLL_MS = 5000;

export default function Messages() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user } = useSession();

  const activeId = userId ? Number(userId) : null;
  const [threads, setThreads] = useState([]);
  const [conversation, setConversation] = useState(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const bottom = useRef(null);

  const loadThreads = useCallback(() => {
    api.threads().then((data) => setThreads(data.threads)).catch(() => setThreads([]));
  }, []);

  useEffect(() => {
    loadThreads();
  }, [loadThreads]);

  useEffect(() => {
    if (!activeId) {
      setConversation(null);
      return undefined;
    }

    let cancelled = false;

    const load = () => {
      api
        .conversation(activeId)
        .then((data) => {
          if (!cancelled) setConversation(data);
        })
        .catch((err) => {
          if (!cancelled) setError(err.message);
        });
    };

    load();
    const timer = setInterval(load, POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [activeId]);

  useEffect(() => {
    if (conversation) loadThreads();
  }, [conversation, loadThreads]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' });
  }, [conversation?.messages.length]);

  async function send(event) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || !activeId) return;

    setSending(true);
    setError('');
    try {
      await api.sendMessage(activeId, body);
      setDraft('');
      const data = await api.conversation(activeId);
      setConversation(data);
      loadThreads();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="messages-page">
      <h1>Messages</h1>

      <div className="messages-layout">
        <aside className="threads">
          {threads.length === 0 && <p className="muted small">No conversations yet.</p>}

          <ul>
            {threads.map((thread) => (
              <li key={thread.user_id}>
                <button
                  type="button"
                  className={thread.user_id === activeId ? 'thread active' : 'thread'}
                  onClick={() => navigate(`/messages/${thread.user_id}`)}
                >
                  <span className="thread-name">{thread.name}</span>
                  <span className="muted small">
                    {thread.sender_id === user.id ? 'you: ' : ''}
                    {thread.body.length > 46 ? thread.body.slice(0, 46) + '…' : thread.body}
                  </span>
                  <span className="muted small thread-time">
                    {formatWhen(thread.created_at)}
                    {thread.unread > 0 ? ` · ${thread.unread} new` : ''}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="conversation">
          {!activeId && (
            <p className="muted">
              Pick a conversation, or start one from <Link to="/matches">your matches</Link>.
            </p>
          )}

          {activeId && conversation && (
            <>
              <header className="conversation-head">
                <h2>{conversation.partner.name}</h2>
                {conversation.partner.location && (
                  <p className="muted small">{conversation.partner.location}</p>
                )}
              </header>

              <ol className="bubbles">
                {conversation.messages.length === 0 && (
                  <li className="muted small">Nothing yet. Say hello and mention the skill you would swap.</li>
                )}
                {conversation.messages.map((message) => (
                  <li
                    key={message.id}
                    className={message.sender_id === user.id ? 'bubble mine' : 'bubble theirs'}
                  >
                    <p>{message.body}</p>
                    <span className="muted small">{formatWhen(message.created_at)}</span>
                  </li>
                ))}
              </ol>
              <div ref={bottom} />

              {error && <p className="error">{error}</p>}

              <form className="composer" onSubmit={send}>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={draft}
                  placeholder={`Write to ${conversation.partner.name}`}
                  onChange={(event) => setDraft(event.target.value)}
                />
                <button type="submit" disabled={sending || draft.trim() === ''}>
                  {sending ? 'Sending…' : 'Send'}
                </button>
              </form>
            </>
          )}

          {activeId && !conversation && !error && <p className="muted">Loading the conversation…</p>}
        </section>
      </div>
    </main>
  );
}
