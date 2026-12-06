
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

let pool = null;
let isConnected = false;

// In-memory fallback stores in case MySQL is offline
export const memoryStore = {
  users: [],
  resumes: [],
  ats_scans: [],
  interview_sessions: [],
  portfolios: [],
  portfolio_messages: [],
  self_intros: [],
  job_applications: []
};

export async function initDB() {
  try {
    // Attempt connecting to MySQL server (without specifying DB first to ensure DB exists)
    const initConnection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    const dbName = process.env.DB_NAME || 'smartcareer';
    await initConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await initConnection.end();

    // Create pool for smartcareer DB
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Test connection
    const testConn = await pool.getConnection();
    testConn.release();
    isConnected = true;
    console.log(`✅ Connected to MySQL Database: ${dbName}`);

    // Create required tables if they don't exist
    await createTables();
  } catch (err) {
    console.warn(`⚠️ MySQL Connection Warning: ${err.message}`);
    console.warn('⚡ Using In-Memory fallback mode for development without crashing server.');
    isConnected = false;
  }
}

async function createTables() {
  if (!pool) return;

  const usersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const resumesTable = `
    CREATE TABLE IF NOT EXISTS resumes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      title VARCHAR(150) DEFAULT 'My ATS Resume',
      resume_data JSON NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `;

  const atsTable = `
    CREATE TABLE IF NOT EXISTS ats_scans (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT,
      score INT NOT NULL,
      target_role VARCHAR(150),
      feedback_level VARCHAR(50),
      missing_keywords JSON,
      matched_keywords JSON,
      tips TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const interviewTable = `
    CREATE TABLE IF NOT EXISTS interview_sessions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      domain VARCHAR(50) NOT NULL,
      total_questions INT NOT NULL,
      score INT NOT NULL,
      answers JSON,
      feedback TEXT,
      completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `;

  const portfoliosTable = `
    CREATE TABLE IF NOT EXISTS portfolios (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT UNIQUE NOT NULL,
      username VARCHAR(100) UNIQUE NOT NULL,
      template_id VARCHAR(50) DEFAULT 'modern',
      portfolio_data JSON NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `;

  const selfIntrosTable = `
    CREATE TABLE IF NOT EXISTS self_intros (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      title VARCHAR(100) DEFAULT 'Elevator Pitch',
      role_title VARCHAR(100),
      script TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `;

  const portfolioMessagesTable = `
    CREATE TABLE IF NOT EXISTS portfolio_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      portfolio_username VARCHAR(100) NOT NULL,
      recruiter_name VARCHAR(150),
      recruiter_email VARCHAR(150) NOT NULL,
      message TEXT NOT NULL,
      is_read BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const jobApplicationsTable = `
    CREATE TABLE IF NOT EXISTS job_applications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      company VARCHAR(150) NOT NULL,
      role VARCHAR(150) NOT NULL,
      status VARCHAR(50) DEFAULT 'Applied',
      salary VARCHAR(80),
      job_url VARCHAR(500),
      notes TEXT,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );
  `;

  await pool.query(usersTable);
  await pool.query(resumesTable);
  await pool.query(atsTable);
  await pool.query(interviewTable);
  await pool.query(portfoliosTable);
  await pool.query(selfIntrosTable);
  await pool.query(portfolioMessagesTable);
  await pool.query(jobApplicationsTable);
  console.log('✅ Database schema verified & tables ready (8 tables)');
}

export function getDB() {
  return { pool, isConnected };
}
