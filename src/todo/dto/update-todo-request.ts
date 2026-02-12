import { z } from 'zod';
import { CreateTodoSchema } from './create-todo-request';

export const UpdateTodoSchema = CreateTodoSchema.partial();

export type UpdateTodoRequest = z.infer<typeof UpdateTodoSchema>;
