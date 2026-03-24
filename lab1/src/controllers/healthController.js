import * as messages from '#constants/messages';

function getHealth() {
  return { status: 'ok' };
}

function getHealthDetails() {
  return {
    pid: process.pid,
    nodeVersion: process.version,
    platform: process.platform,
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
  };
}

function verifyAdminApiKey(request, reply, done) {
  const apiKey = request.headers['x-api-key'];

  if (!apiKey || apiKey !== request.server.config.ADMIN_API_KEY) {
    reply.unauthorized(messages.UNAUTHORIZED);
    return;
  }

  done();
}

export { getHealth, getHealthDetails, verifyAdminApiKey };
