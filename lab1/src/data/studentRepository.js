let students = [{ id: 1, name: 'Ivan', grades: [5, 4, 5], course: 2 }];

function findAll() {
  return [...students];
}

function findById(id) {
  return students.find((s) => s.id === id) || null;
}

function findByCourse(course) {
  return students.filter((s) => s.course === course);
}

function create(studentData) {
  const newStudent = {
    id: students.length > 0 ? Math.max(...students.map((s) => s.id)) + 1 : 1,
    ...studentData,
  };
  students.push(newStudent);
  return newStudent;
}

function update(id, updates) {
  const student = findById(id);
  if (!student) {
    return null;
  }
  Object.assign(student, updates);
  return student;
}

function remove(id) {
  const initialLength = students.length;
  students = students.filter((s) => s.id !== id);
  return students.length < initialLength;
}

module.exports = {
  findAll,
  findById,
  findByCourse,
  create,
  update,
  remove,
};
