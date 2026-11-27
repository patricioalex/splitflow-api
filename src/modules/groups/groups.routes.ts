import { Router } from 'express';
import { authMiddleware } from '../../middlewares/authMiddleware';
import { GroupsController } from './groups.controller';

const groupsRoutes = Router();
const groupsController = new GroupsController();

groupsRoutes.use(authMiddleware);

groupsRoutes.post('/', (req, res, next) => groupsController.create(req, res).catch(next));
groupsRoutes.get('/', (req, res, next) => groupsController.list(req, res).catch(next));
groupsRoutes.post('/:groupId/members', (req, res, next) =>
  groupsController.addMember(req, res).catch(next)
);

export { groupsRoutes };