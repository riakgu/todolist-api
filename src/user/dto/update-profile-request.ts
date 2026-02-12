import { z } from 'zod';

export const UpdateProfileSchema = z.object({
  email: z.email().min(1).max(255).optional(),
  name: z.string().min(1).max(255).optional(),
});

export type UpdateProfileRequest = z.infer<typeof UpdateProfileSchema>;
