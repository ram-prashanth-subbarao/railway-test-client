import { useState } from 'react'
import type { Todo, TodoStatus } from '../types'
import { STATUS_LABELS } from '../types'
import { TodoCard } from './TodoCard'

type Props = {
  status: TodoStatus
  todos: Todo[]
  draggingId: string | null
  onDragStart: (id: string) => void
  onDragEnd: () => void
  onDropTodo: (status: TodoStatus) => void
  onDelete: (id: string) => void
  onEdit: (id: string, input: { title: string; description: string | null }) => Promise<void>
}

export function Column({
  status,
  todos,
  draggingId,
  onDragStart,
  onDragEnd,
  onDropTodo,
  onDelete,
  onEdit,
}: Props) {
  const [isOver, setIsOver] = useState(false)

  return (
    <section
      className={`column${isOver ? ' column--over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        if (!isOver) setIsOver(true)
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setIsOver(false)
        onDropTodo(status)
      }}
    >
      <header className="column__header">
        <h2 className="column__title">{STATUS_LABELS[status]}</h2>
        <span className="column__count">{todos.length}</span>
      </header>
      <div className="column__cards">
        {todos.map((todo) => (
          <TodoCard
            key={todo.id}
            todo={todo}
            onDelete={onDelete}
            onEdit={onEdit}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            isDragging={draggingId === todo.id}
          />
        ))}
        {todos.length === 0 && <p className="column__empty">No items</p>}
      </div>
    </section>
  )
}
