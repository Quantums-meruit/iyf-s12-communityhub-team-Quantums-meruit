import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiRequest } from '../api.js'
import { usePosts } from '../context/usePosts.js'
import { useAuth } from '../context/useAuth.js'

function PostDetailPage() {
  const { postId } = useParams()
  const { posts, loading, error, refetch } = usePosts()
  const { user } = useAuth()
  const [comments, setComments] = useState([])
  const [comment, setComment] = useState('')
  const [commentError, setCommentError] = useState(null)

  useEffect(() => {
    if (!postId) return
    apiRequest(`/api/posts/${postId}/comments`)
      .then(setComments)
      .catch((requestError) => setCommentError(requestError.message))
  }, [postId])

  async function submitComment(event) {
    event.preventDefault()
    setCommentError(null)
    if (!user) {
      setCommentError('Please log in to add a comment')
      return
    }
    try {
      await apiRequest(`/api/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ author: user.name, content: comment }),
      })
      setComment('')
      setComments(await apiRequest(`/api/posts/${postId}/comments`))
    } catch (requestError) {
      setCommentError(requestError.message)
    }
  }

  // Local posts must remain accessible even if the remote API is unavailable.
  const post = posts.find((item) => String(item.id) === postId)

  if (loading && !post) {
    return <main className="main-content"><p role="status">Loading post...</p></main>
  }

  if (error && !post) {
    return (
      <main className="main-content">
        <p role="alert">Could not load this post: {error}</p>
        <button type="button" onClick={refetch}>Try again</button>
      </main>
    )
  }

  if (!post) {
    return (
      <main className="main-content">
        <h1>Post not found</h1>
        <Link to="/posts">Back to posts</Link>
      </main>
    )
  }

  return (
    <main className="main-content">
      <article>
        <h1>{post.title || 'Community post'}</h1>
        <p>{post.content}</p>
        <p>Author: {post.author.name}</p>
      </article>

      <section aria-labelledby="comments-heading">
        <h2 id="comments-heading">Comments</h2>
        {comments.map((item) => <article className="ui-card" key={item.id}><p>{item.content}</p><small>By {item.author}</small></article>)}
        {comments.length === 0 && <p>No comments yet.</p>}
        {user && <form onSubmit={submitComment} className="auth-form">
          <label htmlFor="comment-content">Add a comment</label>
          <textarea id="comment-content" required value={comment} onChange={(event) => setComment(event.target.value)} />
          <button className="ui-button ui-button--primary" type="submit">Post comment</button>
        </form>}
        {!user && <p><Link to="/login">Log in</Link> to add a comment.</p>}
        {commentError && <p className="error-message" role="alert">{commentError}</p>}
      </section>

      <Link to="/posts">Back to posts</Link>
    </main>
  )
}

export default PostDetailPage
