export type TodoStatus = 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'COMPLETED'

export const STATUSES: TodoStatus[] = ['BACKLOG', 'TODO', 'IN_PROGRESS', 'COMPLETED']

export const STATUS_LABELS: Record<TodoStatus, string> = {
  BACKLOG: 'Backlog',
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
}

export type Todo = {
  id: string
  title: string
  description: string | null
  status: TodoStatus
  created_at: string
  updated_at: string
}

export type Comment = {
  id: string
  todo_id: string
  body: string
  created_at: string
}
