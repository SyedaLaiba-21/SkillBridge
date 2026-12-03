import mongoose from 'mongoose'

export function getHealth(_req, res) {
  const dbReady = mongoose.connection.readyState === 1
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    message: dbReady ? 'Backend is connected successfully!' : 'Backend is running but the database is not connected.',
    service: 'SkillBridge API',
    time: new Date().toISOString()
  })
}
