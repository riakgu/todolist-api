import { z } from 'zod';
import { Priority } from '../../../prisma/generated/enums';

export const CreateTodoSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(255, 'Title must be less than 255 characters'),
  description: z.string().optional(),
  completed: z.boolean().optional().default(false),
  priority: z.enum(Priority).optional().default(Priority.MEDIUM),
  due_date: z.iso
    .datetime()
    .optional()
    .transform((val) => (val ? new Date(val) : undefined)),
});

export type CreateTodoRequest = z.infer<typeof CreateTodoSchema>;
