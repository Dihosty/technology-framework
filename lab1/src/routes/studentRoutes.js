import {
  getStudents,
  getStudentById,
  getStudentDetails,
  createStudent,
  updateStudent,
  deleteStudent,
  exportStudents,
  streamStudents,
  importStudents,
  uploadStudentImage,
} from '#controllers/studentController';
import {
  getStudentsQuerySchema,
  exportStudentsQuerySchema,
  createStudentBodySchema,
  updateStudentBodySchema,
  studentIdParamSchema,
  studentListResponseSchema,
  studentResponseSchema,
  studentDetailsResponseSchema,
  deleteStudentResponseSchema,
  importStudentResponseSchema,
  exportStudentResponseSchema,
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

  fastify.get('/students/export', {
    schema: {
      querystring: exportStudentsQuerySchema,
      response: {
        200: exportStudentResponseSchema,
      },
    },
    handler: exportStudents,
  });

  fastify.get('/students/stream', {
    handler: streamStudents,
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

  fastify.get('/students/:id', {
    schema: {
      params: studentIdParamSchema,
      response: {
        200: studentResponseSchema,
        404: errorResponseSchema,
      },
    },
    handler: getStudentById,
  });

  fastify.get('/students/:id/details', {
    schema: {
      params: studentIdParamSchema,
      response: {
        200: studentDetailsResponseSchema,
        404: errorResponseSchema,
      },
    },
    handler: getStudentDetails,
  });

  fastify.post('/students/import', {
    schema: {
      consumes: ['multipart/form-data'],
      response: {
        201: importStudentResponseSchema,
        400: errorResponseSchema,
      },
    },
    handler: importStudents,
  });

  fastify.post('/students/:id/image', {
    schema: {
      params: studentIdParamSchema,
      consumes: ['multipart/form-data'],
      response: {
        200: studentResponseSchema,
        400: errorResponseSchema,
        404: errorResponseSchema,
      },
    },
    handler: uploadStudentImage,
  });
}

export default studentRoutes;
