const { getHealth } = require('#controllers/healthController');

function handleHealthRoutes(req, res, method, pathname) {
  if (method === 'GET' && pathname === '/health') {
    getHealth(req, res);
    return true;
  }
  return false;
}

module.exports = {
  handleHealthRoutes,
};
