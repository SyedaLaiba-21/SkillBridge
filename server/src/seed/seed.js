import dotenv from 'dotenv'
dotenv.config()

import mongoose from 'mongoose'
import connectDB from '../config/db.js'
import Mentor from '../models/Mentor.js'
import CatalogSkill from '../models/CatalogSkill.js'
import Opportunity from '../models/Opportunity.js'
import { mentors, catalog, opportunities } from './data.js'

const reset = process.argv.includes('--reset')

async function run() {
  await connectDB()

  if (reset) {
    // Only removes seeded (system) records, never user-created data.
    await Promise.all([
      Mentor.deleteMany({ user: { $exists: false } }),
      CatalogSkill.deleteMany({}),
      Opportunity.deleteMany({ postedBy: { $exists: false } })
    ])
    console.log('Removed existing seed data.')
  }

  // Idempotent upserts: running the seed twice does not create duplicates.
  const mentorDocs = {}
  for (const m of mentors) {
    const doc = await Mentor.findOneAndUpdate(
      { name: m.name, user: { $exists: false } },
      { $setOnInsert: m },
      { upsert: true, new: true }
    )
    mentorDocs[m.name] = doc._id
  }

  for (const c of catalog) {
    await CatalogSkill.updateOne(
      { name: c.name },
      { $setOnInsert: { ...c, mentor: mentorDocs[c.mentorName] } },
      { upsert: true }
    )
  }

  for (const o of opportunities) {
    await Opportunity.updateOne(
      { title: o.title, organization: o.organization, postedBy: { $exists: false } },
      { $setOnInsert: o },
      { upsert: true }
    )
  }

  console.log(`Seeded ${mentors.length} mentors, ${catalog.length} catalog skills, ${opportunities.length} opportunities.`)
}

run()
  .catch((error) => {
    console.error('Seed failed:', error.message)
    process.exitCode = 1
  })
  .finally(() => mongoose.connection.close())
