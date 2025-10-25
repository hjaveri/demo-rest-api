import bcrypt from 'bcryptjs';
import { getDatabase } from '../config/database.js';

// Create a new user
export const createUser = async (userData) => {
    const { name, email, password } = userData;

    const db = await getDatabase();

    // Check if user already exists
    const existingUser = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser) {
        throw new Error('User with this email already exists');
    }

    // Hash the password before storing using the async version of hash
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user with hashed password
    const now = new Date().toISOString();
    const result = await db.run(
        'INSERT INTO users (name, email, password, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)',
        [name, email, hashedPassword, now, now]
    );

    // Return user without password field
    return {
        id: result.lastID,
        name,
        email,
        createdAt: now,
        updatedAt: now
    };
};

// Function to verify user credentials (returns user object if valid, otherwise null)
export const verifyCredentials = async (email, plainPassword) => {
    const db = await getDatabase();

    // Find user by email
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
        return null;
    }

    // Verify password
    const isMatch = await bcrypt.compare(plainPassword, user.password);
    if (!isMatch) {
        return null;
    }

    // Return user object without password
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
};

// Find user by email
export const findByEmail = async (email) => {
    const db = await getDatabase();
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    return user;
};

// Find user by ID
export const findById = async (id) => {
    const db = await getDatabase();
    const user = await db.get('SELECT * FROM users WHERE id = ?', [id]);
    return user;
};

// Verify password
export const verifyPassword = async (plainPassword, hashedPassword) => {
    return await bcrypt.compare(plainPassword, hashedPassword);
};

// Get all users
export const getAllUsers = async () => {
    const db = await getDatabase();
    const users = await db.all('SELECT id, name, email, createdAt, updatedAt FROM users');
    return users;
};

// Update user
export const updateUser = async (id, updateData) => {
    const db = await getDatabase();
    
    // Check if user exists
    const user = await findById(id);
    if (!user) {
        throw new Error('User not found');
    }

    // If password is being updated, hash it
    if (updateData.password) {
        const saltRounds = 10;
        updateData.password = await bcrypt.hash(updateData.password, saltRounds);
    }

    // Build update query dynamically
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    
    if (fields.length === 0) {
        throw new Error('No fields to update');
    }

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const now = new Date().toISOString();
    
    await db.run(
        `UPDATE users SET ${setClause}, updatedAt = ? WHERE id = ?`,
        [...values, now, id]
    );

    // Return updated user without password
    const updatedUser = await findById(id);
    const { password, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
};

// Delete user
export const deleteUser = async (id) => {
    const db = await getDatabase();
    
    // Check if user exists
    const user = await findById(id);
    if (!user) {
        throw new Error('User not found');
    }

    await db.run('DELETE FROM users WHERE id = ?', [id]);
    return { message: 'User deleted successfully' };
};
