import type { Todo } from '../types'

type Props = {
  todo: Todo
  onDelete: (id: string) => void
  onDragStart: (id: string) => void
  onDragEnd: () => void
  isDragging: boolean
}

export function TodoCard({ todo, onDelete, onDragStart, onDragEnd, isDragging }: Props) {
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
    </article>
  )
}
