import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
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
        <NavLink to="/create" className={({ isActive }) => isActive ? 'is-active' : undefined}>
          Create post
        </NavLink>
        <NavLink to="/about" className={({ isActive }) => isActive ? 'is-active' : undefined}>
          About
        </NavLink>
        {user ? (
          <button className="ui-button ui-button--ghost" type="button" onClick={handleLogout}>Log out</button>
        ) : (
          <NavLink to="/login" className={({ isActive }) => isActive ? 'is-active' : undefined}>Log in</NavLink>
        )}
      </nav>
    </header>
  )
}

export default Header
