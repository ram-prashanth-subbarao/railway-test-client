import { useState, type FormEvent } from 'react'

type Props = {
  onCreate: (input: { title: string; description?: string | null }) => Promise<void>
}

export function NewTodoForm({ onCreate }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed || submitting) return
    setSubmitting(true)
    try {
      await onCreate({
        title: trimmed,
        description: description.trim() || null,
      })
      setTitle('')
      setDescription('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="new-todo" onSubmit={handleSubmit}>
      <input
        className="new-todo__title"
        type="text"
        placeholder="Add a new todo…"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <input
        className="new-todo__description"
        type="text"
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <button type="submit" className="new-todo__submit" disabled={submitting || !title.trim()}>
        {submitting ? 'Adding…' : 'Add'}
      </button>
    </form>
  )
}
