import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} from '#controllers/studentController';
import {
  getStudentsQuerySchema,
  createStudentBodySchema,
  updateStudentBodySchema,
  studentIdParamSchema,
  studentListResponseSchema,
  studentResponseSchema,
  deleteStudentResponseSchema,
  errorResponseSchema,
} from '#schemas/student.schema';

async function studentRoutes(fastify) {
  fastify.get('/students', {
    schema: {
      querystring: getStudentsQuerySchema,
      response: {
        200: studentListResponseSchema,
      },
    },
    handler: getStudents,
  });

  fastify.post('/students', {
    schema: {
      body: createStudentBodySchema,
      response: {
        201: studentResponseSchema,
      },
    },
    handler: createStudent,
  });

  fastify.patch('/students/:id', {
    schema: {
      params: studentIdParamSchema,
      body: updateStudentBodySchema,
      response: {
        200: studentResponseSchema,
        404: errorResponseSchema,
      },
    },
    handler: updateStudent,
  });

  fastify.delete('/students/:id', {
    schema: {
      params: studentIdParamSchema,
      response: {
        200: deleteStudentResponseSchema,
        404: errorResponseSchema,
      },
    },
    handler: deleteStudent,
  });
}

export default studentRoutes;
