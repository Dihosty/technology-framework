import config from '#config';

function logRequest(req, statusCode) {
  const agent = req.headers['user-agent'];
  const ip = req.socket.remoteAddress;

  const log = `[INFO] ${req.method} ${req.url} | Status: ${statusCode} | Agent: ${agent} | IP: ${ip}`;

  if (config.NODE_ENV === 'development') {
    console.log(log);
  } else if (statusCode >= 400) {
    console.log(log);
  }
}

function logError(message, error) {
  console.error(message, error);
}

function logInfo(message) {
  console.log(message);
}

export { logRequest, logError, logInfo };
