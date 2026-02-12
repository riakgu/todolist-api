import { Module } from '@nestjs/common';
import { TodoRepository } from './todo.repository';
import { TodoService } from './todo.service';
import { TodoController } from './todo.controller';

@Module({
  providers: [TodoRepository, TodoService],
  controllers: [TodoController],
})
export class TodoModule {}
