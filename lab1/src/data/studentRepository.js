import { StudentModel } from '#models/student.model';
import { getStudentModel } from '../../db/models/student.js';

function toStudent(doc) {
  if (!doc) {
    return null;
  }

  const { _id, ...student } = doc;
  return {
    ...StudentModel,
    ...student,
    id: Number(_id),
    image: student.image ?? null,
  };
}

function makeStudent(data, id) {
  return {
    ...StudentModel,
    ...data,
    id,
    image: data.image ?? null,
  };
}

function createStudentRepository(db) {
  const Student = getStudentModel(db);

  async function findAll() {
    const students = await Student.find({}).sort({ _id: 1 }).lean();
    return students.map(toStudent);
  }

  async function findById(id) {
    const student = await Student.findById(Number(id)).lean();
    return toStudent(student);
  }

  async function findByCourse(course) {
    const students = await Student.find({ course }).sort({ _id: 1 }).lean();
    return students.map(toStudent);
  }

  async function findPage(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const [students, total] = await Promise.all([
      Student.find({}).sort({ _id: 1 }).skip(offset).limit(limit).lean(),
      Student.countDocuments(),
    ]);

    return {
      data: students.map(toStudent),
      total,
      page,
      limit,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    };
  }

  async function getNextId() {
    const lastStudent = await Student.findOne({}).sort({ _id: -1 }).lean();
    return lastStudent ? Number(lastStudent._id) + 1 : 1;
  }

  async function create(studentData) {
    const id = await getNextId();
    const newStudent = makeStudent(studentData, id);
    const created = await Student.create({
      _id: id,
      name: newStudent.name,
      grades: newStudent.grades,
      course: newStudent.course,
      email: newStudent.email,
      image: newStudent.image,
    });

    return toStudent(created.toObject());
  }

  async function update(id, updates) {
    const updated = await Student.findByIdAndUpdate(
      Number(id),
      { $set: updates },
      { new: true, runValidators: true, lean: true },
    );

    return toStudent(updated);
  }

  async function remove(id) {
    const result = await Student.deleteOne({ _id: Number(id) });
    return result.deletedCount > 0;
  }

  return {
    makeStudent,
    findAll,
    findById,
    findByCourse,
    findPage,
    create,
    update,
    remove,
  };
}

export { createStudentRepository, makeStudent };
