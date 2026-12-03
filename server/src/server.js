// import dotenv from 'dotenv'
// dotenv.config()

// import mongoose from 'mongoose'
// import app from './app.js'
// import connectDB from './config/db.js'
// import { validateEnv } from './config/env.js'

// const PORT = process.env.PORT || 5000

// async function startServer() {
//   try {
//     validateEnv()
//     await connectDB()

//     const server = app.listen(PORT, () => {
//       console.log(`SkillBridge API running on http://localhost:${PORT}`)
//     })

//     const shutdown = async (signal) => {
//       console.log(`${signal} received, shutting down...`)
//       server.close(async () => {
//         await mongoose.connection.close()
//         process.exit(0)
//       })
//       setTimeout(() => process.exit(1), 10000).unref()
//     }
//     process.on('SIGINT', () => shutdown('SIGINT'))
//     process.on('SIGTERM', () => shutdown('SIGTERM'))
//   } catch (error) {
//     console.error('Server startup failed:', error.message)
//     process.exit(1)
//   }
// }

// process.on('unhandledRejection', (reason) => {
//   console.error('Unhandled rejection:', reason)
// })

// startServer()




import dotenv from 'dotenv'
dotenv.config()

import mongoose from 'mongoose'
import app from './app.js'
import connectDB from './config/db.js'
import { validateEnv } from './config/env.js'

const PORT = process.env.PORT || 5000

async function startServer() {
  try {
    validateEnv()
    await connectDB()

    const server = app.listen(PORT, () => {
      console.log(`SkillBridge API running on http://localhost:${PORT}`)
    })

    const shutdown = async (signal) => {
      console.log(`${signal} received, shutting down...`)
      server.close(async () => {
        await mongoose.connection.close()
        process.exit(0)
      })
      setTimeout(() => process.exit(1), 10000).unref()
    }
    process.on('SIGINT', () => shutdown('SIGINT'))
    process.on('SIGTERM', () => shutdown('SIGTERM'))
  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exit(1)
  }
}

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason)
})

startServer()
