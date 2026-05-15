import { useCallback, useEffect, useMemo, useState } from 'react'
import { Column } from './components/Column'
import { NewTodoForm } from './components/NewTodoForm'
import * as api from './api'
import type { Todo, TodoStatus } from './types'
import { STATUSES } from './types'
import './App.css'

function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const data = await api.listTodos()
      setTodos(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load todos')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const byStatus = useMemo(() => {
    const groups: Record<TodoStatus, Todo[]> = {
      BACKLOG: [],
      TODO: [],
      IN_PROGRESS: [],
      COMPLETED: [],
    }
    for (const todo of todos) groups[todo.status].push(todo)
    return groups
  }, [todos])

  async function handleCreate(input: { title: string; description?: string | null }) {
    const created = await api.createTodo(input)
    setTodos((prev) => [created, ...prev])
  }

  async function handleDelete(id: string) {
    const previous = todos
    setTodos((prev) => prev.filter((t) => t.id !== id))
    try {
      await api.deleteTodo(id)
    } catch (err) {
      setTodos(previous)
      setError(err instanceof Error ? err.message : 'Failed to delete todo')
    }
  }

  async function handleEdit(
    id: string,
    input: { title: string; description: string | null },
  ) {
    const previous = todos
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, ...input } : t)))
    try {
      const updated = await api.updateTodo(id, input)
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      setTodos(previous)
      setError(err instanceof Error ? err.message : 'Failed to update todo')
      throw err
    }
  }

  async function handleDropTodo(status: TodoStatus) {
    if (!draggingId) return
    const id = draggingId
    const current = todos.find((t) => t.id === id)
    setDraggingId(null)
    if (!current || current.status === status) return

    const previous = todos
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)))
    try {
      const updated = await api.updateTodoStatus(id, status)
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      setTodos(previous)
      setError(err instanceof Error ? err.message : 'Failed to update todo')
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Kanban</h1>
        <NewTodoForm onCreate={handleCreate} />
      </header>

      {error && (
        <div className="banner banner--error" role="alert">
          {error}
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}

      {loading ? (
        <p className="app__loading">Loading…</p>
      ) : (
        <main className="board">
          {STATUSES.map((status) => (
            <Column
              key={status}
              status={status}
              todos={byStatus[status]}
              draggingId={draggingId}
              onDragStart={setDraggingId}
              onDragEnd={() => setDraggingId(null)}
              onDropTodo={handleDropTodo}
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
          ))}
        </main>
      )}
    </div>
  )
}

export default App
