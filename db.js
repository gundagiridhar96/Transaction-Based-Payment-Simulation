const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "1100",
  database: "bank_db"
});

db.connect((err)=>{
  if(err) throw err;
  console.log("Database Connected");
});

module.exports = db;
