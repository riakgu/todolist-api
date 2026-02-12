import { Inject, Injectable } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { TodoRepository } from './todo.repository';
import { CreateTodoRequest } from './dto/create-todo-request';
import { TodoResponse } from './dto/todo-response';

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
}
