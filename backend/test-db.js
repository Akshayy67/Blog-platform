import Database from "better-sqlite3";

try {
  console.log("Testing database connection...");
  console.log("better-sqlite3 imported successfully");

  const db = new Database(":memory:");
  console.log("Database created successfully");

  db.exec("CREATE TABLE test (id INTEGER PRIMARY KEY, name TEXT)");
  console.log("Table created successfully");

  const stmt = db.prepare("INSERT INTO test (name) VALUES (?)");
  stmt.run("Hello World");
  console.log("Data inserted successfully");

  const result = db.prepare("SELECT * FROM test").all();
  console.log("Query result:", result);

  db.close();
  console.log("Database test completed successfully!");
} catch (error) {
  console.error("Database test failed:", error);
}
