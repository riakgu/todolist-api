import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { TodoRepository } from './todo.repository';
import { CreateTodoRequest } from './dto';
import { TodoResponse } from './dto';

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
}
