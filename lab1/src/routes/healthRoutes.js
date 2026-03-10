import { getHealth } from '#controllers/healthController';

function handleHealthRoutes(req, res, method, pathname) {
  if (method === 'GET' && pathname === '/health') {
    getHealth(req, res);
    return true;
  }
  return false;
}

export { handleHealthRoutes };
