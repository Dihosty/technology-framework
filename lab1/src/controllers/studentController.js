const studentService = require('#services/studentService');
const { parseBody } = require('#utils/bodyParser');
const { sendSuccess, sendError } = require('#utils/response');
const {
  validate,
  formatErrors,
  getStudentsQuerySchema,
  createStudentSchema,
  updateStudentSchema,
  studentIdParamSchema,
} = require('#validators');
const httpStatus = require('#constants/httpStatus');
const messages = require('#constants/messages');

function getStudents(req, res, queryParams) {
  // Validate query
  const queryObject = Object.fromEntries(queryParams.entries());
  const { valid, errors } = validate(getStudentsQuerySchema, queryObject);

  if (!valid) {
    return sendError(res, formatErrors(errors), httpStatus.BAD_REQUEST);
  }

  const course = queryParams.get('course');
  const students = studentService.getAllStudents(course);

  sendSuccess(res, students, httpStatus.OK);
}

async function createStudent(req, res) {
  try {
    const data = await parseBody(req);

    // Validate body
    const { valid, errors } = validate(createStudentSchema, data);

    if (!valid) {
      return sendError(res, formatErrors(errors), httpStatus.BAD_REQUEST);
    }

    const newStudent = studentService.createStudent(data);
    sendSuccess(res, newStudent, httpStatus.CREATED);
  } catch (err) {
    sendError(res, messages.INVALID_JSON, httpStatus.BAD_REQUEST);
  }
}

async function updateStudent(req, res, idParam) {
  const paramsValidation = validate(studentIdParamSchema, { id: idParam });
  if (!paramsValidation.valid) {
    return sendError(
      res,
      formatErrors(paramsValidation.errors),
      httpStatus.BAD_REQUEST,
    );
  }

  const id = Number(idParam);

  const student = studentService.getStudentById(id);
  if (!student) {
    return sendError(res, messages.NOT_FOUND, httpStatus.NOT_FOUND);
  }

  try {
    const updates = await parseBody(req);

    const { valid, errors } = validate(updateStudentSchema, updates);

    if (!valid) {
      return sendError(res, formatErrors(errors), httpStatus.BAD_REQUEST);
    }

    const updatedStudent = studentService.updateStudent(id, updates);
    sendSuccess(res, updatedStudent, httpStatus.OK);
  } catch (err) {
    sendError(res, messages.INVALID_JSON, httpStatus.BAD_REQUEST);
  }
}

function deleteStudent(req, res, idParam) {
  const paramsValidation = validate(studentIdParamSchema, { id: idParam });
  if (!paramsValidation.valid) {
    return sendError(
      res,
      formatErrors(paramsValidation.errors),
      httpStatus.BAD_REQUEST,
    );
  }

  const id = Number(idParam);
  const deleted = studentService.deleteStudent(id);

  if (!deleted) {
    return sendError(res, messages.NOT_FOUND, httpStatus.NOT_FOUND);
  }

  sendSuccess(res, { message: messages.STUDENT_REMOVED }, httpStatus.OK);
}

module.exports = {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
};
