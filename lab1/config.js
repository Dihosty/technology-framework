const fs = require('fs')

if (fs.existsSync('.env')) {
  const envFile = fs.readFileSync('.env', 'utf-8')

  envFile.split('\n').forEach((line) => {
    const [key, value] = line.split('=')
    if (key && value) {
      let val = value.trim()
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1)
      }
      process.env[key.trim()] = val
    }
  })
}

const PORT = process.env.PORT
const HOSTNAME = process.env.HOSTNAME
const NODE_ENV = process.env.NODE_ENV

if (!PORT || isNaN(PORT)) {
  console.error('Invalid PORT')
  process.exit(1)
}

if (!HOSTNAME) {
  console.error('Invalid HOSTNAME')
  process.exit(1)
}

if (!['development', 'production'].includes(NODE_ENV)) {
  console.error('NODE_ENV must be development or production')
  process.exit(1)
}

module.exports = {
  PORT: Number(PORT),
  HOSTNAME,
  NODE_ENV,
}
