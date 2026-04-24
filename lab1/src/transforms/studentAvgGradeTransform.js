import { Transform } from 'stream';

class StudentAvgGradeTransform extends Transform {
  constructor() {
    super({ objectMode: true });
  }

  _transform(student, _encoding, callback) {
    const grades = Array.isArray(student?.grades) ? student.grades : [];
    const avgGrade =
      grades.length > 0
        ? Number(
            (
              grades.reduce((sum, value) => sum + Number(value || 0), 0) /
              grades.length
            ).toFixed(2),
          )
        : 0;

    this.push({
      id: student.id,
      name: student.name,
      avgGrade,
      course: student.course,
      email: student.email,
      image: student.image ?? null,
    });

    callback();
  }
}

export { StudentAvgGradeTransform };
