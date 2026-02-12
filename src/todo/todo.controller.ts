import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { TodoService } from './todo.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ZodValidationPipe } from '../common/pipe/zod-validation.pipe';
import { ApiResponse } from '../common/dto/api-response';
import { TodoResponse } from './dto';
import { type CreateTodoRequest, CreateTodoSchema } from './dto';
import { type JwtAuthRequest } from '../auth/jwt.strategy';

@Controller('/api/todos')
export class TodoController {
  constructor(private todoService: TodoService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Req() jwtAuthRequest: JwtAuthRequest,
    @Body(new ZodValidationPipe(CreateTodoSchema))
    request: CreateTodoRequest,
  ): Promise<ApiResponse<TodoResponse>> {
    const todo = await this.todoService.create(
      jwtAuthRequest.user.userId,
      request,
    );

    return ApiResponse.success(todo, 'Todo created', HttpStatus.CREATED);
  }
}
