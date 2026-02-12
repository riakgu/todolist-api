import { PrismaService } from '../common/service/prisma.service';
import { Injectable } from '@nestjs/common';
import { Priority } from '../../prisma/generated/enums';

@Injectable()
export class TodoRepository {
  constructor(private readonly prismaService: PrismaService) {}

  async save(
    userId: number,
    data: {
      title: string;
      description?: string;
      completed?: boolean;
      priority?: Priority;
      due_date?: Date;
    },
  ) {
    return this.prismaService.todo.create({
      data: {
        ...data,
        user_id: userId,
      },
      select: {
        id: true,
        title: true,
        description: true,
        completed: true,
        priority: true,
        due_date: true,
        created_at: true,
        updated_at: true,
        user_id: false,
      },
    });
  }

  async getById(id: number, userId: number) {
    return this.prismaService.todo.findUnique({
      where: { id, user_id: userId },
    });
  }

  async getAll(userId: number, skip: number, limit: number) {
    return this.prismaService.todo.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      skip: skip,
      take: limit,
    });
  }

  async countByUserId(userId: number) {
    return this.prismaService.todo.count({
      where: { user_id: userId },
    });
  }

  async delete(id: number, userId: number) {
    return this.prismaService.todo.delete({
      where: { id, user_id: userId },
    });
  }

  async update(
    id: number,
    userId: number,
    data: {
      title: string;
      description?: string;
      completed?: boolean;
      priority?: Priority;
      due_date?: Date;
    },
  ) {
    return this.prismaService.todo.update({
      where: { id, user_id: userId },
      data,
    });
  }
}
