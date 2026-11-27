import { Router } from 'express';
import { authMiddleware } from '../../middlewares/authMiddleware';
import { SplitsController } from './splits.controller';

const splitsRoutes = Router();
const splitsController = new SplitsController();

splitsRoutes.use(authMiddleware);

splitsRoutes.post('/', (req, res, next) => splitsController.create(req, res).catch(next));
splitsRoutes.patch('/:splitId/settle', (req, res, next) =>
  splitsController.settle(req, res).catch(next)
);

export { splitsRoutes };