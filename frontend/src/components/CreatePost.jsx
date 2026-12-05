import { useState } from 'react'
import Button from './Button.jsx'

function CreatePost({ onCreatePost }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    const trimmedTitle = title.trim()
    const trimmedContent = content.trim()

    if (!trimmedTitle || !trimmedContent) {
      return
    }

    onCreatePost({ title: trimmedTitle, content: trimmedContent })
    setTitle('')
    setContent('')
  }

  return (
    <section className="create-post" aria-labelledby="create-post-heading">
      <h2 id="create-post-heading">Create a post</h2>

      <form onSubmit={handleSubmit}>
        <label className="ui-input__label" htmlFor="post-title">Post title</label>
        <input
          className="ui-input__control"
          id="post-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Give your post a title"
          maxLength={120}
          required
        />

        <label className="visually-hidden" htmlFor="post-content">
          What's on your mind?
        </label>

        <textarea
          id="post-content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Share something with your community..."
          required
        />

        <footer className="create-post__footer">
          <span>{content.length} characters</span>

          <Button type="submit" disabled={!title.trim() || !content.trim()}>
            Publish post
          </Button>
        </footer>
      </form>
    </section>
  )
}

export default CreatePost
