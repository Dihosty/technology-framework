import { sendSuccess } from '#utils/response';
import * as httpStatus from '#constants/httpStatus';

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

export { getHealth };
