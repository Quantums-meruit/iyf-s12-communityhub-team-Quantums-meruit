import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Header from './Header.jsx'
import Sidebar from './Sidebar.jsx'
import Footer from './Footer.jsx'
import '../App.css'

function AppLayout() {
  const { user } = useAuth()
  const profile = user ? { ...user, name: user.name || user.username } : null

  return (
    <section className="app" aria-label="CommunityHub application">
      <Header />

      <section className="app-layout" aria-label="Community layout">
        <Sidebar user={profile} isAuthenticated={Boolean(user)} />
        <section className="main-content-wrapper">
          <Outlet />
        </section>
      </section>

      <Footer />
    </section>
  )
}

export default AppLayout
