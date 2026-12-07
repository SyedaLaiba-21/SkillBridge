import mongoose from 'mongoose'
import app from '../../client/src/app.jsx'

let connecting

async function connect() {
  if (mongoose.connection.readyState === 1) return
  if (!connecting) {
    connecting = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 })
      .catch((err) => { connecting = null; throw err })
  }
  await connecting
}

export default async function handler(req, res) {
  try {
    await connect()
  } catch (err) {
    console.error('DB connection error:', err.message)
    return res.status(500).json({ message: 'Database connection failed.' })
  }
  return app(req, res)
}