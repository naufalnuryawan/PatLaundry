import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const uri = process.env.MONGODB_URI;

async function resetSeed() {
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db('patlaundry');
    const metaCollection = db.collection('app_meta');
    
    // Delete seeding flag
    await metaCollection.deleteOne({ metaKey: 'seeded_v1' });
    console.log('✅ Seeding flag removed - admin will be created on next server start');
    
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await client.close();
    console.log('Connection closed');
  }
}

resetSeed();
