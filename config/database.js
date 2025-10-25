import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

// Initialize database connection
let db = null;

export const initDatabase = async () => {
    try {
        if (db) return db;

        db = await open({
            filename: './database.sqlite',
            driver: sqlite3.Database
        });

        // Create users table if it doesn't exist
        await db.exec(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY ,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                createdAt TEXT NOT NULL,
                updatedAt TEXT NOT NULL
            )
        `);

        console.log('✅ Database initialized successfully');
        return db;
    } catch (error) {
        console.error('❌ Database initialization error:', error.message);
        throw error;
    }
};

export const getDatabase = async () => {
    try {
        if (!db) {
            await initDatabase();
        }
        return db;
    } catch (error) {
        console.error('❌ Error getting database:', error.message);
        throw error;
    }
};

