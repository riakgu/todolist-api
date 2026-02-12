import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { TodoRepository } from './todo.repository';
import { CreateTodoRequest, UpdateTodoRequest, TodoResponse } from './dto';
import { Pagination } from '../common/dto/pagination';

@Injectable()
export class TodoService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private logger: Logger,
    private todoRepository: TodoRepository,
  ) {}

  async create(
    userId: number,
    request: CreateTodoRequest,
  ): Promise<TodoResponse> {
    const todo = await this.todoRepository.save(userId, request);

    return TodoResponse.fromTodo(todo);
  }

  async getById(userId: number, id: number) {
    const todo = await this.todoRepository.getById(id, userId);

    if (!todo) {
      throw new NotFoundException('Todo not found');
    }

    return TodoResponse.fromTodo(todo);
  }

  async getAll(
    userId: number,
    page: number,
    size: number,
    filters?: { search?: string; completed?: boolean; priority?: string },
  ) {
    const skip = (page - 1) * size;

    const [todos, total] = await Promise.all([
      this.todoRepository.getAll(userId, skip, size, filters),
      this.todoRepository.countByUserId(userId, filters),
    ]);

    return {
      data: TodoResponse.fromTodos(todos),
      pagination: new Pagination(page, size, total),
    };
  }

  async deleteById(userId: number, id: number) {
    const todo = await this.todoRepository.getById(id, userId);

    if (!todo) {
      throw new NotFoundException('Todo not found');
    }

    await this.todoRepository.delete(id, userId);
  }

  async updateById(userId: number, id: number, request: UpdateTodoRequest) {
    let todo = await this.todoRepository.getById(id, userId);

    if (!todo) {
      throw new NotFoundException('Todo not found');
    }

    todo = await this.todoRepository.update(todo.id, todo.user_id, request);

    return TodoResponse.fromTodo(todo);
  }
}
