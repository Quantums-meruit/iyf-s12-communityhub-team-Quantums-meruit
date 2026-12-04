import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(form)
      navigate('/posts')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return <main className="page-content">
    <section className="auth-card ui-card">
      <h1>Log in</h1>
      <form onSubmit={handleSubmit} className="auth-form">
        <label>Email<input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
        <label>Password<input type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="ui-button ui-button--primary" disabled={loading}>{loading ? 'Logging in...' : 'Log in'}</button>
      </form>
      <p>New to CommunityHub? <Link to="/register">Create an account</Link></p>
    </section>
  </main>
}

export default LoginPage
