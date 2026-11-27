import { prisma } from '../../config/prisma';
import { AppError } from '../../errors/AppError';
import type { AddMemberInput, CreateGroupInput } from './groups.schema';

export class GroupsService {
  async create(ownerId: string, data: CreateGroupInput) {
    return prisma.group.create({
      data: {
        name: data.name,
        description: data.description,
        ownerId,
        members: {
          create: { userId: ownerId },
        },
      },
      include: {
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });
  }

  async listByUser(userId: string) {
    return prisma.group.findMany({
      where: {
        members: { some: { userId } },
      },
      include: {
        _count: { select: { members: true, expenses: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addMember(requesterId: string, groupId: string, { email }: AddMemberInput) {
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: { members: true },
    });

    if (!group) {
      throw new AppError('Group not found', 404);
    }

    const isRequesterMember = group.members.some((m) => m.userId === requesterId);
    if (!isRequesterMember) {
      throw new AppError('You are not a member of this group', 403);
    }

    const userToAdd = await prisma.user.findUnique({ where: { email } });
    if (!userToAdd) {
      throw new AppError('User with this email not found', 404);
    }

    const alreadyMember = group.members.some((m) => m.userId === userToAdd.id);
    if (alreadyMember) {
      throw new AppError('User is already in this group', 409);
    }

    return prisma.groupMember.create({
      data: { groupId, userId: userToAdd.id },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }
}