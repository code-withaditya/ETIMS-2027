const { MongoClient } = require('mongodb');

async function testConnection() {
  // Using standard connection string format if SRV lookup is blocked by local network DNS
  const uri = 'mongodb://aditya08raj10_db_user:aditya08raj10_db_user@cluster0-shard-00-00.o1xtjrb.mongodb.net:27017,cluster0-shard-00-01.o1xtjrb.mongodb.net:27017,cluster0-shard-00-02.o1xtjrb.mongodb.net:27017/etims2027?ssl=true&replicaSet=cluster0-shard-0&authSource=admin&retryWrites=true&w=majority';
  console.log('Testing connection to MongoDB Atlas with standard seed list...');
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('etims2027');
    const collections = await db.listCollections().toArray();
    console.log('Successfully connected to MongoDB Atlas!');
    console.log('Collections:', collections.map(c => c.name));
  } catch (error) {
    console.error('Connection failed:', error);
  } finally {
    await client.close();
  }
}

testConnection();
