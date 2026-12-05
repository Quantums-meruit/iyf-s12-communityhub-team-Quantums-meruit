import { useMemo, useState } from 'react'
import useFetch from '../hooks/useFetch.js'
import useLocalStorage from '../hooks/useLocalStorage.js'
import { API_URL, apiRequest } from '../api.js'
import { PostsContext } from './PostsContextValue.js'
import { useAuth } from './AuthContext.jsx'
import { filterPosts } from '../utils/postSearch.js'

function mapApiPost(post, localLikes = []) {
  return {
    id: String(post.id),
    title: post.title,
    content: post.content,
    author: {
      id: post.author,
      name: post.author,
    },
    createdAt: post.createdAt,
    likes: localLikes,
    likeCount: (Number(post.likes) || 0) + localLikes.length,
  }
}

function PostsProvider({ children }) {
  const { user } = useAuth()
  const currentUser = user
    ? {
        id: String(user.username || user.id),
        name: user.username || user.name,
      }
    : null
  const {
    data,
    loading,
    error,
    refetch,
  } = useFetch(`${API_URL}/api/posts`)

  const [apiLikes, setApiLikes] = useLocalStorage(
    'communityhub:backend-post-likes',
    {},
  )
  const [searchQuery, setSearchQuery] = useState('')

  const posts = useMemo(
    () => (data?.posts ?? []).map((post) => (
      mapApiPost(post, apiLikes[post.id] ?? [])
    )),
    [data, apiLikes],
  )

  const filteredPosts = useMemo(
    () => filterPosts(posts, searchQuery),
    [posts, searchQuery],
  )

  async function addPost({ title, content }) {
    if (!currentUser) {
      throw new Error('Please log in to create a post')
    }

    const createdPost = await apiRequest('/api/posts', {
      method: 'POST',
      body: JSON.stringify({ title, content }),
    })

    refetch()
    return mapApiPost(createdPost)
  }

  function likePost(postId) {
    if (!currentUser) return

    setApiLikes((currentLikes) => {
      const existingLikes = currentLikes[postId] ?? []
      const alreadyLiked = existingLikes.includes(currentUser.id)

      return {
        ...currentLikes,
        [postId]: alreadyLiked
          ? existingLikes.filter((id) => id !== currentUser.id)
          : [...existingLikes, currentUser.id],
      }
    })
  }

  async function removePost(postId) {
    if (!currentUser) {
      throw new Error('Please log in to delete a post')
    }

    await apiRequest(`/api/posts/${postId}`, { method: 'DELETE' })
    refetch()
  }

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
