import mongoose from 'mongoose'

export default async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing. Add it to server/.env')
  }

  mongoose.set('strictQuery', true)
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 })
  console.log('MongoDB connected successfully')
}
