import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../api.js'
import { PostsContext } from './PostsContextValue.js'
import { filterPosts } from '../utils/postSearch.js'
import { useAuth } from './useAuth.js'

function PostsProvider({ children }) {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  async function refetch() {
    setLoading(true)
    setError(null)
    try {
      const result = await apiRequest('/api/posts?limit=100&sort=newest')
      setData(result.posts)
    } catch (fetchError) {
      setError(fetchError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refetch() }, [])

  const posts = useMemo(() => (data ?? []).map((post) => ({
    id: post.id,
    title: post.title,
    content: post.content,
    author: { id: post.author, name: post.author },
    createdAt: post.createdAt,
    likes: [],
    likesCount: post.likes ?? 0,
  })), [data])

  const filteredPosts = useMemo(
    () => filterPosts(posts, searchQuery),
    [posts, searchQuery],
  )

  async function addPost(content, title) {
    if (!user) throw new Error('Please log in to create a post')
    const created = await apiRequest('/api/posts', {
      method: 'POST',
      body: JSON.stringify({
        title: title?.trim() || content.trim().slice(0, 80),
        content: content.trim(),
        author: user.name,
      }),
    })
    await refetch()
    return created
  }

  function likePost(_postId) {
    // Likes remain displayed from the backend; a dedicated like endpoint is not yet implemented.
  }

  async function removePost(postId) {
    await apiRequest(`/api/posts/${postId}`, { method: 'DELETE' })
    await refetch()
  }

  const currentUser = user ? { id: user.name, name: user.name } : { id: 'guest', name: 'Guest' }

  const value = {
    posts,
    filteredPosts,
    loading,
    error,
    refetch,
    addPost,
    likePost,
    removePost,
    currentUser,
    searchQuery,
    setSearchQuery,
  }

  return (
    <PostsContext.Provider value={value}>
      {children}
    </PostsContext.Provider>
  )
}

export { PostsProvider }
