// import mongoose from 'mongoose'

// export default async function connectDB() {
//   if (!process.env.MONGO_URI) {
//     throw new Error('MONGO_URI is missing. Add it to server/.env')
//   }

//   mongoose.set('strictQuery', true)
//   await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 })
//   console.log('MongoDB connected successfully')
// }

import mongoose from 'mongoose'

let connecting

// Safe to call many times: reuses the live connection or the one already in progress.
// Serverless hosts (Vercel) never run server.js, so requests call this lazily.
export async function ensureConnection() {
  if (mongoose.connection.readyState === 1) return
  if (mongoose.connection.readyState === 0) connecting = null

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing. Add it to the environment variables.')
  }

  if (!connecting) {
    mongoose.set('strictQuery', true)
    connecting = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 })
      .catch((err) => {
        connecting = null
        throw err
      })
  }
  await connecting
}

export default async function connectDB() {
  await ensureConnection()
  console.log('MongoDB connected successfully')
}
