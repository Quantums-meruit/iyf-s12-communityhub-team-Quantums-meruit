import { Link, NavLink, useNavigate } from 'react-router-dom'
import Button from './Button.jsx'
import { useAuth } from '../context/AuthContext.jsx'

function Header() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="site-header">
      <Link className="site-brand" to="/" aria-label="CommunityHub home">
        <span className="site-brand-mark" aria-hidden="true">C</span>
        <span>CommunityHub</span>
      </Link>

      <nav className="header-nav" aria-label="Main navigation">
        <NavLink to="/" end className={({ isActive }) => isActive ? 'is-active' : undefined}>
          Home
        </NavLink>
        <NavLink to="/posts" className={({ isActive }) => isActive ? 'is-active' : undefined}>
          Posts
        </NavLink>
        {user && (
          <>
            <NavLink to="/create" className={({ isActive }) => isActive ? 'is-active' : undefined}>
              Create post
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => isActive ? 'is-active' : undefined}>
              Profile
            </NavLink>
          </>
        )}
        <NavLink to="/about" className={({ isActive }) => isActive ? 'is-active' : undefined}>
          About
        </NavLink>
        {!loading && !user && (
          <>
            <NavLink to="/login" className={({ isActive }) => isActive ? 'is-active' : undefined}>
              Sign in
            </NavLink>
            <NavLink to="/register" className={({ isActive }) => isActive ? 'is-active' : undefined}>
              Register
            </NavLink>
          </>
        )}
        {user && (
          <>
            <span className="header-user">{user.username}</span>
            <Button variant="ghost" onClick={handleLogout}>Sign out</Button>
          </>
        )}
      </nav>
    </header>
  )
}

export default Header
