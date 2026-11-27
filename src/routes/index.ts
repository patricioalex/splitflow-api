import { Router } from 'express';
import { transactionsRoutes } from '../modules/transactions/transactions.routes';
import { authRoutes } from '../modules/auth/auth.routes';
import { groupsRoutes } from '../modules/groups/groups.routes';
import { splitsRoutes } from '../modules/splits/splits.routes';

const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/transactions', transactionsRoutes);
routes.use('/groups', groupsRoutes);
routes.use('/splits', splitsRoutes);
routes.get('/', (_req, res) => {
  return res.json({ message: 'SplitFlow API v1 is running' });
});

export { routes };