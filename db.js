const mysql = require("mysql2/promise");
   
   const connection = mysql.createPool({
       host: process.env.DB_HOST || "127.0.0.1",
       port: process.env.DB_PORT || 3306,
       user: process.env.DB_USER || "root",
       password: process.env.DB_PASSWORD || "luiz281510",
       database: process.env.DB_NAME || "clinica_medica"
   });
   
   module.exports = connection;