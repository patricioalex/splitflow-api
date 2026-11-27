import { z } from 'zod';

export const createGroupSchema = z.object({
  name: z.string().min(2, 'Group name must have at least 2 characters'),
  description: z.string().optional(),
});

export const addMemberSchema = z.object({
  email: z.string().email('Invalid member email'),
});

export const groupIdParamSchema = z.object({
  groupId: z.string().uuid('Invalid group ID'),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type AddMemberInput = z.infer<typeof addMemberSchema>;