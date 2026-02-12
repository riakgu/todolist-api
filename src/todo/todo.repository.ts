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

  private buildWhereClause(
    userId: number,
    filters?: { search?: string; completed?: boolean; priority?: string },
  ) {
    const where: Record<string, any> = { user_id: userId };

    if (filters?.search) {
      where.title = { contains: filters.search, mode: 'insensitive' };
    }

    if (filters?.completed !== undefined) {
      where.completed = filters.completed;
    }

    if (filters?.priority) {
      where.priority = filters.priority as Priority;
    }

    return where;
  }

  async getAll(
    userId: number,
    skip: number,
    limit: number,
    filters?: { search?: string; completed?: boolean; priority?: string },
  ) {
    return this.prismaService.todo.findMany({
      where: this.buildWhereClause(userId, filters),
      orderBy: { created_at: 'desc' },
      skip: skip,
      take: limit,
    });
  }

  async countByUserId(
    userId: number,
    filters?: { search?: string; completed?: boolean; priority?: string },
  ) {
    return this.prismaService.todo.count({
      where: this.buildWhereClause(userId, filters),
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
      title?: string;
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
