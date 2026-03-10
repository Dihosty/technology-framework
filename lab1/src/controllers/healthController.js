const { sendSuccess } = require('#utils/response');
const httpStatus = require('#constants/httpStatus');

function getHealth(req, res) {
  const healthData = {
    pid: process.pid,
    nodeVersion: process.version,
    platform: process.platform,
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
  };

  sendSuccess(res, healthData, httpStatus.OK);
}

module.exports = {
  getHealth,
};
