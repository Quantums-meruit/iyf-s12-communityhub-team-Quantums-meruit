import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Button from '../components/Button.jsx'
import './AuthPage.css'

function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { user, loading, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) return <p role="status">Checking your session...</p>
  if (user) return <Navigate to="/" replace />

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      if (isRegister) {
        await register({
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password,
        })
      } else {
        await login({ email: form.email.trim(), password: form.password })
      }

      const destination = location.state?.from?.pathname || '/'
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <header className="auth-page__intro">
        <p className="eyebrow">COMMUNITYHUB ACCOUNT</p>
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p>
          {isRegister
            ? 'Join the conversation and connect with your community.'
            : 'Sign in to continue to your community.'}
        </p>
      </header>

      <form className="auth-form" onSubmit={handleSubmit}>
        {isRegister && (
          <label className="ui-input" htmlFor="username">
            <span className="ui-input__label">Username</span>
            <input
              className="ui-input__control"
              id="username"
              name="username"
              autoComplete="username"
              minLength={3}
              maxLength={30}
              required
              value={form.username}
              onChange={updateField}
            />
          </label>
        )}

        <label className="ui-input" htmlFor="email">
          <span className="ui-input__label">Email address</span>
          <input
            className="ui-input__control"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={updateField}
          />
        </label>

        <label className="ui-input" htmlFor="password">
          <span className="ui-input__label">Password</span>
          <input
            className="ui-input__control"
            id="password"
            name="password"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            minLength={6}
            maxLength={72}
            required
            value={form.password}
            onChange={updateField}
          />
        </label>

        {error && <p className="auth-form__error" role="alert">{error}</p>}

        <Button type="submit" disabled={submitting}>
          {submitting
            ? 'Please wait...'
            : isRegister ? 'Create account' : 'Sign in'}
        </Button>
      </form>

      <p className="auth-page__switch">
        {isRegister ? 'Already have an account?' : 'New to CommunityHub?'}{' '}
        <Link to={isRegister ? '/login' : '/register'}>
          {isRegister ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
    </main>
  )
}

export default AuthPage
