import * as studentService from '#services/studentService';
import * as messages from '#constants/messages';

function getStudents(request) {
  const course = request.query.course;
  const students = studentService.getAllStudents(course);
  return students;
}

async function createStudent(request, reply) {
  const newStudent = studentService.createStudent(request.body);
  reply.code(201);
  return newStudent;
}

async function updateStudent(request, reply) {
  const id = request.params.id;

  const student = studentService.getStudentById(id);
  if (!student) {
    return reply.notFound(messages.NOT_FOUND);
  }

  const updatedStudent = studentService.updateStudent(id, request.body);
  return updatedStudent;
}

function deleteStudent(request, reply) {
  const id = request.params.id;
  const deleted = studentService.deleteStudent(id);

  if (!deleted) {
    return reply.notFound(messages.NOT_FOUND);
  }

  return { message: messages.STUDENT_REMOVED };
}

export { getStudents, createStudent, updateStudent, deleteStudent };
