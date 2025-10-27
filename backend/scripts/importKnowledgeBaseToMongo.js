const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const KnowledgeBase = require('../models/KnowledgeBase');
const seed = require('../data/knowledgeBaseSeed');

async function run() {
  await mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB for import');

  for (const entry of seed) {
    const existing = await KnowledgeBase.findOne({ name: entry.name });
    if (existing) {
      existing.questions = Array.from(new Set([...(existing.questions || []), ...(entry.questions || [])]));
      existing.responses = Array.from(new Set([...(existing.responses || []), ...(entry.responses || [])]));
      existing.context = entry.context || existing.context;
      await existing.save();
      console.log('Updated', entry.name);
    } else {
      await KnowledgeBase.create({ name: entry.name, context: entry.context, questions: entry.questions, responses: entry.responses, description: entry.description || '' });
      console.log('Inserted', entry.name);
    }
  }

  console.log('Import complete');
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
