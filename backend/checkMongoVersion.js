const { MongoClient } = require('mongodb');
require('dotenv').config({ path: './.env' });

async function checkMongoVersion() {
  const uri = process.env.MONGODB_URI;
  const client = new MongoClient(uri, {
    user: process.env.MONGODB_USER,
    pass: process.env.MONGODB_PASSWORD
  });

  try {
    await client.connect();
    const admin = client.db().admin();
    
    // Get server version
    const serverInfo = await admin.serverStatus();
    console.log('MongoDB Version:', serverInfo.version);
    console.log('MongoDB Server Status:', serverInfo.ok === 1 ? 'Running' : 'Not Running');
    
    // Get database list
    const dbs = await admin.listDatabases();
    console.log('\nAvailable Databases:');
    dbs.databases.forEach(db => {
      console.log(`- ${db.name}`);
    });

  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
  } finally {
    await client.close();
  }
}

checkMongoVersion(); 