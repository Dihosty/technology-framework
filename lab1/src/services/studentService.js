function createStudentService(studentRepository) {
  async function getAllStudents(course = null) {
    if (course) {
      return studentRepository.findByCourse(Number(course));
    }
    return studentRepository.findAll();
  }

  async function getStudentsPage(page = 1, limit = 10) {
    return studentRepository.findPage(page, limit);
  }

  async function getStudentById(id) {
    return studentRepository.findById(id);
  }

  async function createStudent(studentData) {
    return studentRepository.create(studentData);
  }

  async function updateStudent(id, updates) {
    return studentRepository.update(id, updates);
  }

  async function deleteStudent(id) {
    return studentRepository.remove(id);
  }

  return {
    getAllStudents,
    getStudentsPage,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent,
  };
}

export { createStudentService };
