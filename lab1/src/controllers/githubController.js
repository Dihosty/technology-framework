import { getSharedReposV1, getSharedReposV2 } from '#services/githubService';

function parseRepo(repo) {
  return String(repo || '').trim();
}

async function getSharedReposV1Handler(request, reply) {
  const repo = parseRepo(request.query.repo);

  try {
    return await getSharedReposV1(repo, request.server.config);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    reply.code(statusCode);
    return {
      statusCode,
      error: statusCode === 404 ? 'Not Found' : 'Bad Request',
      message: error.message,
    };
  }
}

async function getSharedReposV2Handler(request, reply) {
  const repo = parseRepo(request.query.repo);

  try {
    return await getSharedReposV2(repo, request.server.config);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    reply.code(statusCode);
    return {
      statusCode,
      error: statusCode === 404 ? 'Not Found' : 'Bad Request',
      message: error.message,
    };
  }
}

export { getSharedReposV1Handler, getSharedReposV2Handler };
