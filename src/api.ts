import type { Todo, TodoStatus } from './types'

const BASE = import.meta.env.VITE_API_URL ?? '/api'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  })
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`${res.status} ${res.statusText}: ${body}`)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export const listTodos = () => request<Todo[]>('/todos')

export const createTodo = (input: {
  title: string
  description?: string | null
  status?: TodoStatus
}) =>
  request<Todo>('/todos', {
    method: 'POST',
    body: JSON.stringify(input),
  })

export const updateTodoStatus = (id: string, status: TodoStatus) =>
  request<Todo>(`/todos/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

export const updateTodo = (
  id: string,
  input: { title?: string; description?: string | null },
) =>
  request<Todo>(`/todos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })

export const deleteTodo = (id: string) =>
  request<void>(`/todos/${id}`, { method: 'DELETE' })
