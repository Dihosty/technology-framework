const { createServer } = require('node:http')
const config = require('./config')

let STUDENTS = [{ id: 1, name: 'Ivan', grades: [5, 4, 5], course: 2 }]

function logRequest(req, statusCode) {
  const agent = req.headers['user-agent']
  const ip = req.socket.remoteAddress

  const log = `[INFO] ${req.method} ${req.url} | Status: ${statusCode} | Agent: ${agent} | IP: ${ip}`

  if (config.NODE_ENV === 'development') {
    console.log(log)
  } else if (statusCode >= 400) {
    console.log(log)
  }
}

const server = createServer((req, res) => {
  const method = req.method
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`)
  const pathname = parsedUrl.pathname

  res.setHeader('Content-Type', 'application/json')

  //HEALTH
  if (method === 'GET' && pathname === '/health') {
    const healthData = {
      pid: process.pid,
      nodeVersion: process.version,
      platform: process.platform,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
    }

    res.statusCode = 200
    logRequest(req, 200)
    return res.end(JSON.stringify(healthData))
  }

  // GET
  if (method === 'GET' && pathname === '/students') {
    const course = parsedUrl.searchParams.get('course')
    let result = [...STUDENTS]

    if (course) {
      result = result.filter((student) => student.course === Number(course))
    }

    res.statusCode = 200
    logRequest(req, 200)
    return res.end(JSON.stringify(result))
  }

  // POST
  if (method === 'POST' && pathname === '/students') {
    let body = ''

    req.on('data', (chunk) => {
      body += chunk
    })

    req.on('end', () => {
      try {
        const data = JSON.parse(body)

        if (!data.name || !Array.isArray(data.grades) || !data.course) {
          res.statusCode = 400
          logRequest(req, 400)
          return res.end(JSON.stringify({ error: 'Invalid data' }))
        }

        const newStudent = {
          id: STUDENTS.length + 1,
          name: data.name,
          grades: data.grades,
          course: data.course,
        }

        STUDENTS.push(newStudent)

        res.statusCode = 201
        logRequest(req, 201)
        res.end(JSON.stringify(newStudent))
      } catch {
        res.statusCode = 400
        logRequest(req, 400)
        res.end(JSON.stringify({ error: 'Invalid JSON' }))
      }
    })

    return
  }

  // PATCH
  if (method === 'PATCH' && pathname.startsWith('/students/')) {
    const id = Number(pathname.split('/')[2])
    let body = ''

    req.on('data', (chunk) => {
      body += chunk
    })

    req.on('end', () => {
      try {
        const student = STUDENTS.find((s) => s.id === id)

        if (!student) {
          res.statusCode = 404
          logRequest(req, 404)
          return res.end(JSON.stringify({ error: 'Not found' }))
        }

        const updates = JSON.parse(body)

        if (updates.id) {
          res.statusCode = 400
          logRequest(req, 400)
          return res.end(JSON.stringify({ error: 'Cannot update id' }))
        }

        Object.assign(student, updates)

        res.statusCode = 200
        logRequest(req, 200)
        res.end(JSON.stringify(student))
      } catch {
        res.statusCode = 400
        logRequest(req, 400)
        res.end(JSON.stringify({ error: 'Invalid JSON' }))
      }
    })

    return
  }

  // DELETE
  if (method === 'DELETE' && pathname.startsWith('/students/')) {
    const id = Number(pathname.split('/')[2])
    const initialLength = STUDENTS.length

    STUDENTS = STUDENTS.filter((s) => s.id !== id)

    if (STUDENTS.length === initialLength) {
      res.statusCode = 404
      logRequest(req, 404)
      return res.end(JSON.stringify({ error: 'Not found' }))
    }

    res.statusCode = 200
    logRequest(req, 200)
    return res.end(JSON.stringify({ message: 'Student removed' }))
  }

  res.statusCode = 404
  logRequest(req, 404)
  res.end(JSON.stringify({ error: 'Route not found' }))
})

//Graceful Shutdown
function gracefulShutdown(signal) {
  console.log(`Received ${signal}. Shutting down...`)

  server.close((err) => {
    if (err) {
      console.error('Shutdown error:', err)
      process.exit(1)
    }
    console.log('Server closed successfully')
    process.exit(0)
  })

  setTimeout(() => {
    console.error('Forcing shutdown...')
    process.exit(1)
  }, 10000)
}

// Signals
process.on('SIGINT', () => gracefulShutdown('SIGINT'))
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))

// error handlers
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err)
  gracefulShutdown('uncaughtException')
})

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err)
  gracefulShutdown('unhandledRejection')
})

server.listen(config.PORT, config.HOSTNAME, () => {
  console.log(`Server running at http://${config.HOSTNAME}:${config.PORT}`)
})
