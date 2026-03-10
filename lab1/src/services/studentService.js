const studentRepository = require('#data/studentRepository');

function getAllStudents(course = null) {
  if (course) {
    return studentRepository.findByCourse(Number(course));
  }
  return studentRepository.findAll();
}

function getStudentById(id) {
  return studentRepository.findById(id);
}

function createStudent(studentData) {
  return studentRepository.create(studentData);
}

function updateStudent(id, updates) {
  return studentRepository.update(id, updates);
}

function deleteStudent(id) {
  return studentRepository.remove(id);
}

module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
