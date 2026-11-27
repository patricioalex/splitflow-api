import { Router } from 'express';
import { authMiddleware } from '../../middlewares/authMiddleware';
import { TransactionsController } from './transactions.controller';

const transactionsRoutes = Router();
const transactionsController = new TransactionsController();

transactionsRoutes.use(authMiddleware);

transactionsRoutes.post('/', (req, res, next) =>
  transactionsController.create(req, res).catch(next)
);
transactionsRoutes.get('/', (req, res, next) =>
  transactionsController.list(req, res).catch(next)
);
transactionsRoutes.get('/summary', (req, res, next) =>
  transactionsController.summary(req, res).catch(next)
);
transactionsRoutes.delete('/:id', (req, res, next) =>
  transactionsController.delete(req, res).catch(next)
);

export { transactionsRoutes };