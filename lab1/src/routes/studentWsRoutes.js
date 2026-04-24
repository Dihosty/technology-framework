import * as studentService from '#services/studentService';
import { studentEvents } from '#utils/events';
import { addImageUrl } from '#utils/imageUrl';

async function studentWsRoutes(fastify) {
  const clients = new Set();

  const broadcast = (payload) => {
    const message = JSON.stringify(payload);

    for (const socket of clients) {
      if (socket.readyState === 1) {
        socket.send(message);
      }
    }
  };

  const onCreated = (data) => broadcast({ event: 'created', data });
  const onUpdated = (data) => broadcast({ event: 'updated', data });
  const onDeleted = (id) => broadcast({ event: 'deleted', id });

  studentEvents.on('student:created', onCreated);
  studentEvents.on('student:updated', onUpdated);
  studentEvents.on('student:deleted', onDeleted);

  fastify.addHook('onClose', async () => {
    studentEvents.off('student:created', onCreated);
    studentEvents.off('student:updated', onUpdated);
    studentEvents.off('student:deleted', onDeleted);
    clients.clear();
  });

  fastify.get('/students/ws', { websocket: true }, async (socket, request) => {
    clients.add(socket);

    const students = await studentService.getAllStudents();
    socket.send(
      JSON.stringify({
        event: 'snapshot',
        data: students.map((student) => addImageUrl(request, student)),
      }),
    );

    socket.on('close', () => {
      clients.delete(socket);
    });
  });
}

export default studentWsRoutes;
