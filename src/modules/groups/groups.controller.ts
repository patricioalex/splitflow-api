import type { Request, Response } from 'express';
import { GroupsService } from './groups.service';
import { addMemberSchema, createGroupSchema, groupIdParamSchema } from './groups.schema';

const groupsService = new GroupsService();

export class GroupsController {
  async create(req: Request, res: Response) {
    const data = createGroupSchema.parse(req.body);
    const group = await groupsService.create(req.userId, data);
    return res.status(201).json(group);
  }

  async list(req: Request, res: Response) {
    const groups = await groupsService.listByUser(req.userId);
    return res.status(200).json(groups);
  }

  async addMember(req: Request, res: Response) {
    const { groupId } = groupIdParamSchema.parse(req.params);
    const data = addMemberSchema.parse(req.body);
    const member = await groupsService.addMember(req.userId, groupId, data);
    return res.status(201).json(member);
  }
}