import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSession } from '../session.jsx';

export default function Nav() {
  const { user, signOut } = useSession();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  return (
    <header className="site-head">
      <Link className="brand" to="/">
        Skill<span>Swap</span>
      </Link>

      <nav className="site-nav">
        <NavLink to="/stats">Most wanted</NavLink>

        {user ? (
          <>
            <NavLink to="/matches">Matches</NavLink>
            <NavLink to="/messages">Messages</NavLink>
            <NavLink to="/profile">{user.name.split(' ')[0]}</NavLink>
            <button type="button" className="link-button" onClick={handleSignOut}>
              Sign out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Sign in</NavLink>
            <NavLink to="/register">Join</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
