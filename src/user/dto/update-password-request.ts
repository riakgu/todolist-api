import { z } from 'zod';

export const UpdatePasswordSchema = z.object({
  oldPassword: z.string().min(1).max(255),
  newPassword: z.string().min(8).max(255),
});

export type UpdatePasswordRequest = z.infer<typeof UpdatePasswordSchema>;
