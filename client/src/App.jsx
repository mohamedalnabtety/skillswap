import { Navigate, Route, Routes } from 'react-router-dom';
import Nav from './components/Nav.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Matches from './pages/Matches.jsx';
import Messages from './pages/Messages.jsx';
import Profile from './pages/Profile.jsx';
import Register from './pages/Register.jsx';
import Stats from './pages/Stats.jsx';
import { useSession } from './session.jsx';

function Private({ children }) {
  const { user, loading } = useSession();

  if (loading) return <p className="muted page-note">Opening the door…</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { loading } = useSession();

  return (
    <>
      <Nav />
      {loading ? (
        <p className="muted page-note">One moment…</p>
      ) : (
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/profile"
            element={
              <Private>
                <Profile />
              </Private>
            }
          />
          <Route
            path="/matches"
            element={
              <Private>
                <Matches />
              </Private>
            }
          />
          <Route
            path="/messages"
            element={
              <Private>
                <Messages />
              </Private>
            }
          />
          <Route
            path="/messages/:userId"
            element={
              <Private>
                <Messages />
              </Private>
            }
          />
          <Route path="/stats" element={<Stats />} />
          <Route path="*" element={<p className="page-note">That page does not exist.</p>} />
        </Routes>
      )}
      <footer className="site-footer">
        <p>SkillSwap, a small project about trading what you know.</p>
      </footer>
    </>
  );
}
