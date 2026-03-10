const {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} = require('#controllers/studentController');

function handleStudentRoutes(req, res, method, pathname, queryParams) {
  // GET /students
  if (method === 'GET' && pathname === '/students') {
    getStudents(req, res, queryParams);
    return true;
  }

  // POST /students
  if (method === 'POST' && pathname === '/students') {
    createStudent(req, res);
    return true;
  }

  // PATCH /students/:id
  if (method === 'PATCH' && pathname.startsWith('/students/')) {
    const idParam = pathname.split('/')[2];
    updateStudent(req, res, idParam);
    return true;
  }

  // DELETE /students/:id
  if (method === 'DELETE' && pathname.startsWith('/students/')) {
    const idParam = pathname.split('/')[2];
    deleteStudent(req, res, idParam);
    return true;
  }

  return false;
}

module.exports = {
  handleStudentRoutes,
};
