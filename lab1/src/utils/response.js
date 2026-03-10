function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

function sendSuccess(res, data, statusCode = 200) {
  sendJson(res, statusCode, data);
}

function sendError(res, message, statusCode = 400) {
  sendJson(res, statusCode, { error: message });
}

module.exports = {
  sendJson,
  sendSuccess,
  sendError,
};
