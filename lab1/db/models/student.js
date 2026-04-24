import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    _id: {
      type: Number,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    grades: {
      type: [Number],
      required: true,
      default: [],
    },
    course: {
      type: Number,
      required: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: null,
    },
  },
  {
    versionKey: false,
    collection: 'students',
    id: false,
  },
);

function getStudentModel(connection) {
  return (
    connection.models.Student || connection.model('Student', studentSchema)
  );
}

export { getStudentModel };
