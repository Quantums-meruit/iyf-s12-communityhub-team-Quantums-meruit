import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import CreatePost from '../components/CreatePost.jsx'
import { usePosts } from '../context/usePosts.js'
import { useAuth } from '../context/useAuth.js'
import styles from './CreatePostPage.module.css'

function CreatePostPage() {
  const { addPost } = usePosts()
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  if (authLoading) return <main className={styles.page}><p role="status">Checking authentication...</p></main>
  if (!user) return <Navigate to="/login" replace />

  async function handleCreatePost(content) {
    setError(null)
    setSubmitting(true)
    try {
      const newPost = await addPost(content)
      navigate(`/posts/${newPost.id}`)
    } catch (createError) {
      setError(createError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <p className="eyebrow">COMMUNITY VOICES</p>
        <h1>Create a post</h1>
        <p>
          Share an update, ask a question, or start a conversation with
          the CommunityHub members.
        </p>
      </header>

      <div className={styles.editor}>
        <CreatePost onCreatePost={handleCreatePost} />
      </div>

      {submitting && <p role="status">Publishing post...</p>}
      {error && <p className="error-message" role="alert">{error}</p>}

      <p className={styles.guidance}>
        Your post is saved to CommunityHub and shared with the community.
      </p>

      <Link className={styles.backLink} to="/posts">
        ← Browse community posts
      </Link>
    </main>
  )
}

export default CreatePostPage
