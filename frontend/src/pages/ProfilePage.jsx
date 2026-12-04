import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import UserProfile from '../components/UserProfile.jsx'
import Button from '../components/Button.jsx'
import { getMyProfile } from '../utils/auth.js'
import './ProfilePage.css'

function ProfilePage() {
  const { token, updateProfile } = useAuth()
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({ name: '', username: '' })
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    getMyProfile(token)
      .then((member) => {
        if (!active) return
        setProfile(member)
        setForm({ name: member.name || '', username: member.username || '' })
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [token])

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setSaving(true)

    try {
      const updated = await updateProfile({
        name: form.name.trim(),
        username: form.username.trim(),
      })
      setProfile(updated)
      setForm({ name: updated.name || '', username: updated.username || '' })
      setEditing(false)
      setMessage('Your profile has been updated.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p role="status">Loading your profile...</p>

  return (
    <main className="page-content profile-page">
      <header className="page-heading">
        <section>
          <h1>Your profile</h1>
          <p>View and manage your CommunityHub account details.</p>
        </section>
      </header>

      {error && <p className="profile-message profile-message--error" role="alert">{error}</p>}
      {message && <p className="profile-message" role="status">{message}</p>}

      {profile && (
        <>
          <UserProfile user={profile} onEdit={() => setEditing(true)} />

          <section className="profile-details" aria-labelledby="profile-details-heading">
            <h2 id="profile-details-heading">Account details</h2>
            <dl>
              <div>
                <dt>Email address</dt>
                <dd>{profile.email}</dd>
              </div>
              <div>
                <dt>Account role</dt>
                <dd>{profile.role || 'user'}</dd>
              </div>
            </dl>
          </section>
        </>
      )}

      {editing && (
        <section className="profile-editor" aria-labelledby="profile-editor-heading">
          <header>
            <h2 id="profile-editor-heading">Edit your profile</h2>
            <Button variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
          </header>
          <form onSubmit={handleSubmit}>
            <label className="ui-input" htmlFor="profile-name">
              <span className="ui-input__label">Name</span>
              <input
                className="ui-input__control"
                id="profile-name"
                name="name"
                autoComplete="name"
                maxLength={80}
                required
                value={form.name}
                onChange={updateField}
              />
            </label>
            <label className="ui-input" htmlFor="profile-username">
              <span className="ui-input__label">Username</span>
              <input
                className="ui-input__control"
                id="profile-username"
                name="username"
                autoComplete="username"
                minLength={3}
                maxLength={30}
                required
                value={form.username}
                onChange={updateField}
              />
            </label>
            <p className="profile-editor__note">Email and account role cannot be changed here.</p>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save changes'}
            </Button>
          </form>
        </section>
      )}
    </main>
  )
}

export default ProfilePage
