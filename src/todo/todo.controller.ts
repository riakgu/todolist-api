import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { TodoService } from './todo.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ZodValidationPipe } from '../common/pipe/zod-validation.pipe';
import { ApiResponse } from '../common/dto/api-response';
import {
  type CreateTodoRequest,
  type UpdateTodoRequest,
  CreateTodoSchema,
  UpdateTodoSchema,
  TodoResponse,
} from './dto';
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

  @UseGuards(JwtAuthGuard)
  @Get('/:id')
  @HttpCode(HttpStatus.OK)
  async getById(
    @Req() jwtAuthRequest: JwtAuthRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ApiResponse<TodoResponse>> {
    const todo = await this.todoService.getById(jwtAuthRequest.user.userId, id);

    return ApiResponse.success(todo, 'Todo retrieved', HttpStatus.OK);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  @HttpCode(HttpStatus.OK)
  async getAll(
    @Req() jwtAuthRequest: JwtAuthRequest,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('size', new DefaultValuePipe(10), ParseIntPipe) size: number,
    @Query('search') search?: string,
    @Query('completed') completed?: string,
    @Query('priority') priority?: string,
  ) {
    const result = await this.todoService.getAll(
      jwtAuthRequest.user.userId,
      page,
      size,
      {
        search,
        completed: completed !== undefined ? completed === 'true' : undefined,
        priority: priority?.toUpperCase(),
      },
    );

    return ApiResponse.paginated(result.data, result.pagination);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('/:id')
  @HttpCode(HttpStatus.OK)
  async delete(
    @Req() jwtAuthRequest: JwtAuthRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    await this.todoService.deleteById(jwtAuthRequest.user.userId, id);

    return ApiResponse.message('Todo has been deleted');
  }

  @UseGuards(JwtAuthGuard)
  @Put('/:id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Req() jwtAuthRequest: JwtAuthRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateTodoSchema))
    request: UpdateTodoRequest,
  ) {
    const todo = await this.todoService.updateById(
      jwtAuthRequest.user.userId,
      id,
      request,
    );

    return ApiResponse.success(todo, 'Todo updated', HttpStatus.OK);
  }
}
