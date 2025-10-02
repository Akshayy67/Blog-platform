import Database from 'better-sqlite3';

try {
  console.log('Testing better-sqlite3...');
  const db = new Database(':memory:');
  console.log('Database created successfully!');
  
  db.exec('CREATE TABLE test (id INTEGER PRIMARY KEY, name TEXT)');
  console.log('Table created successfully!');
  
  const insert = db.prepare('INSERT INTO test (name) VALUES (?)');
  insert.run('Hello World');
  console.log('Data inserted successfully!');
  
  const select = db.prepare('SELECT * FROM test');
  const rows = select.all();
  console.log('Data retrieved:', rows);
  
  db.close();
  console.log('Database test completed successfully!');
} catch (error) {
  console.error('Database test failed:', error);
  process.exit(1);
}
