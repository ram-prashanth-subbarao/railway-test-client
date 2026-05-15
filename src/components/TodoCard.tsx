import { useState, type FormEvent, type KeyboardEvent } from 'react'
import type { Todo } from '../types'

type Props = {
  todo: Todo
  onDelete: (id: string) => void
  onEdit: (id: string, input: { title: string; description: string | null }) => Promise<void>
  onDragStart: (id: string) => void
  onDragEnd: () => void
  isDragging: boolean
}

export function TodoCard({ todo, onDelete, onEdit, onDragStart, onDragEnd, isDragging }: Props) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(todo.title)
  const [description, setDescription] = useState(todo.description ?? '')
  const [saving, setSaving] = useState(false)

  function startEdit() {
    setTitle(todo.title)
    setDescription(todo.description ?? '')
    setEditing(true)
  }

  function cancelEdit() {
    setEditing(false)
    setSaving(false)
  }

  async function submit(e?: FormEvent) {
    e?.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle || saving) return
    const trimmedDesc = description.trim()
    const nextDesc = trimmedDesc.length ? trimmedDesc : null
    if (trimmedTitle === todo.title && nextDesc === (todo.description ?? null)) {
      setEditing(false)
      return
    }
    setSaving(true)
    try {
      await onEdit(todo.id, { title: trimmedTitle, description: nextDesc })
      setEditing(false)
    } catch {
      // error surfaced via App-level banner; stay in edit mode
    } finally {
      setSaving(false)
    }
  }

  function handleDescriptionKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Escape') {
      e.preventDefault()
      cancelEdit()
    } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      void submit()
    }
  }

  if (editing) {
    return (
      <form className="card card--editing" onSubmit={submit}>
        <input
          className="card__edit-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault()
              cancelEdit()
            }
          }}
          autoFocus
          required
          maxLength={255}
          aria-label="Title"
        />
        <textarea
          className="card__edit-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={handleDescriptionKeyDown}
          placeholder="Description (optional)"
          rows={2}
          maxLength={2000}
          aria-label="Description"
        />
        <div className="card__edit-actions">
          <button
            type="button"
            className="card__edit-cancel"
            onClick={cancelEdit}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="card__edit-save"
            disabled={saving || !title.trim()}
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    )
  }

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
      onDoubleClick={startEdit}
    >
      <header className="card__header">
        <h3 className="card__title">{todo.title}</h3>
        <div className="card__actions">
          <button
            type="button"
            className="card__edit"
            aria-label={`Edit ${todo.title}`}
            onClick={startEdit}
          >
            ✎
          </button>
          <button
            type="button"
            className="card__delete"
            aria-label={`Delete ${todo.title}`}
            onClick={() => onDelete(todo.id)}
          >
            ×
          </button>
        </div>
      </header>
      {todo.description && <p className="card__description">{todo.description}</p>}
    </article>
  )
}
