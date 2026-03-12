// db.js
// This file creates and exports a PostgreSQL connection pool
 
const { Pool } = require("pg");
 
// Create a new Pool instance with your database credentials
const pool = new Pool({
  user: 'postgres',       // Your PostgreSQL username
  host: 'localhost',      // Database is running on your local machine
  database: 'blogapp',    // The name of the database we created
  password: '12345', // The password you set during PostgreSQL installation
  port: 5432,             // Default PostgreSQL port
});
 
// Test the connection when the app starts
pool.connect((err, client, release) => {
  if (err) {
    return console.error('Error connecting to database:', err.stack);
  }
  console.log('Successfully connected to PostgreSQL database');
  release(); // Release the client back to the pool
});
module.exports = pool;
 
