import { Priority, Todo } from '../../../prisma/generated/client';

type TodoWithoutUserId = Omit<Todo, 'user_id'>;

export class TodoResponse {
  id: number;
  user;
  title: string;
  description?: string | null;
  completed: boolean;
  priority: Priority;
  due_date?: Date | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(todo: TodoWithoutUserId) {
    this.id = todo.id;
    this.title = todo.title;
    this.description = todo.description;
    this.completed = todo.completed;
    this.priority = todo.priority;
    this.due_date = todo.due_date;
    this.createdAt = todo.created_at;
    this.updatedAt = todo.updated_at;
  }

  static fromTodo(todo: TodoWithoutUserId) {
    return new TodoResponse(todo);
  }

  static fromTodos(todos: Todo[]) {
    return todos.map((todo) => new TodoResponse(todo));
  }
}
