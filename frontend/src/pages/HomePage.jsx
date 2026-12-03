import { Link } from 'react-router-dom'
import UserProfile from '../components/UserProfile.jsx'
import CreatePost from '../components/CreatePost.jsx'
import PostList from '../components/PostList.jsx'
import { usePosts } from '../context/usePosts.js'
import { useAuth } from '../context/AuthContext.jsx'

function HomePage() {
  const { user } = useAuth()
  const {
    posts,
    loading,
    error,
    refetch,
    addPost,
    likePost,
    removePost,
  } = usePosts()

  return (
    <main className="main-content" id="feed">
      <section className="welcome-card" id="home">
        <p className="eyebrow">YOUR SPACE, YOUR PEOPLE</p>
        <h1>Welcome to your community.</h1>
        <p>
          A place to connect, share ideas, and keep up with the groups
          you care about.
        </p>
      </section>

      {user && (
        <>
          <UserProfile user={{ ...user, name: user.name || user.username }} />
          <CreatePost onCreatePost={addPost} />
        </>
      )}

      {!user && (
        <section className="feed-placeholder" aria-label="Join the conversation">
          <div>
            <h2>Join the conversation</h2>
            <p>Sign in to create posts and take part in the community.</p>
          </div>
          <Link className="text-link" to="/login">Sign in</Link>
        </section>
      )}

      {loading && <p role="status">Loading community posts...</p>}

      {error && (
        <section aria-label="Post loading error">
          <p role="alert">Could not load community posts: {error}</p>
          <button type="button" onClick={refetch}>Try again</button>
        </section>
      )}

      {!loading && !error && (
        <PostList
          posts={posts}
          currentUserId={user ? String(user.id) : undefined}
          onToggleLike={likePost}
          onDeletePost={removePost}
        />
      )}
    </main>
  )
}

export default HomePage
