import { handleHealthRoutes } from '#routes/healthRoutes';
import { handleStudentRoutes } from '#routes/studentRoutes';
import { sendError } from '#utils/response';
import * as httpStatus from '#constants/httpStatus';

//Main router to handle all routes
function router(req, res) {
  const method = req.method;
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;
  const queryParams = parsedUrl.searchParams;

  res.setHeader('Content-Type', 'application/json');

  // Health routes
  if (handleHealthRoutes(req, res, method, pathname)) {
    return;
  }

  // Student routes
  if (handleStudentRoutes(req, res, method, pathname, queryParams)) {
    return;
  }

  //route not found
  sendError(res, 'Route not found', httpStatus.NOT_FOUND);
}

export default router;
