import { useState, type FormEvent, type KeyboardEvent } from 'react'
import type { Comment, Todo } from '../types'
import * as api from '../api'

type Props = {
  todo: Todo
  onDelete: (id: string) => void
  onDragStart: (id: string) => void
  onDragEnd: () => void
  isDragging: boolean
}

export function TodoCard({ todo, onDelete, onDragStart, onDragEnd, isDragging }: Props) {
  const [expanded, setExpanded] = useState(false)
  const [comments, setComments] = useState<Comment[] | null>(null)
  const [loadingComments, setLoadingComments] = useState(false)
  const [draft, setDraft] = useState('')
  const [posting, setPosting] = useState(false)
  const [commentsError, setCommentsError] = useState<string | null>(null)

  async function toggleExpanded() {
    const next = !expanded
    setExpanded(next)
    if (next && comments === null && !loadingComments) {
      setLoadingComments(true)
      setCommentsError(null)
      try {
        const data = await api.listComments(todo.id)
        setComments(data)
      } catch (err) {
        setCommentsError(err instanceof Error ? err.message : 'Failed to load comments')
      } finally {
        setLoadingComments(false)
      }
    }
  }

  async function submitComment(e?: FormEvent) {
    e?.preventDefault()
    const body = draft.trim()
    if (!body || posting) return
    setPosting(true)
    setCommentsError(null)
    try {
      const created = await api.createComment(todo.id, body)
      setComments((prev) => (prev ? [...prev, created] : [created]))
      setDraft('')
    } catch (err) {
      setCommentsError(err instanceof Error ? err.message : 'Failed to add comment')
    } finally {
      setPosting(false)
    }
  }

  async function removeComment(commentId: string) {
    const previous = comments
    setComments((prev) => prev?.filter((c) => c.id !== commentId) ?? null)
    try {
      await api.deleteComment(commentId)
    } catch (err) {
      setComments(previous)
      setCommentsError(err instanceof Error ? err.message : 'Failed to delete comment')
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      void submitComment()
    }
  }

  const commentCount = comments?.length

  return (
    <article
      className={`card${isDragging ? ' card--dragging' : ''}`}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('text/plain', todo.id)
        onDragStart(todo.id)
      }}
      onDragEnd={onDragEnd}
    >
      <header className="card__header">
        <h3 className="card__title">{todo.title}</h3>
        <button
          type="button"
          className="card__delete"
          aria-label={`Delete ${todo.title}`}
          onClick={() => onDelete(todo.id)}
        >
          ×
        </button>
      </header>
      {todo.description && <p className="card__description">{todo.description}</p>}

      <button
        type="button"
        className="card__comments-toggle"
        aria-expanded={expanded}
        onClick={toggleExpanded}
      >
        💬 {commentCount !== undefined ? commentCount : 'Comments'}
        <span className="card__comments-chevron" aria-hidden>
          {expanded ? '▾' : '▸'}
        </span>
      </button>

      {expanded && (
        <div
          className="card__comments"
          // prevent drag from intercepting clicks/typing in the comments area
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
        >
          {loadingComments && <p className="card__comments-empty">Loading…</p>}
          {!loadingComments && comments && comments.length === 0 && (
            <p className="card__comments-empty">No comments yet.</p>
          )}
          {comments && comments.length > 0 && (
            <ul className="card__comment-list">
              {comments.map((c) => (
                <li key={c.id} className="card__comment">
                  <span className="card__comment-body">{c.body}</span>
                  <button
                    type="button"
                    className="card__comment-delete"
                    aria-label="Delete comment"
                    onClick={() => removeComment(c.id)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          {commentsError && <p className="card__comments-error">{commentsError}</p>}
          <form className="card__comment-form" onSubmit={submitComment}>
            <textarea
              className="card__comment-input"
              placeholder="Add a comment…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              maxLength={2000}
            />
            <button
              type="submit"
              className="card__comment-submit"
              disabled={posting || !draft.trim()}
            >
              {posting ? 'Posting…' : 'Post'}
            </button>
          </form>
        </div>
      )}
    </article>
  )
}
