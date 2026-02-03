import Database from 'better-sqlite3';
import config from '../config/config.js';

const db = new Database(config.dbPath);

console.log(`Connected to database at ${config.dbPath}`);

export default db;
