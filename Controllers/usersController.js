import { validationResult } from 'express-validator';
import { createUser, findByEmail, verifyPassword } from '../models/User.js';

// Register a new user (signup)
export const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const errors = [];

        // Helper function to check for empty or whitespace
        const isEmptyOrBlank = (v) => typeof v !== 'string' || v.trim() === '';

        // Validate email
        if (isEmptyOrBlank(email)) {
            errors.push({ param: 'email', msg: 'Email is required and cannot be empty' });
        } else {
            // Simple email regex for validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.trim())) {
                errors.push({ param: 'email', msg: 'Email must be a valid email address' });
            } else {
                // Check if email already exists
                const existingUser = await findByEmail(email.trim());
                if (existingUser) {
                    errors.push({ param: 'email', msg: 'Email is already taken' });
                }
            }
        }

        // Validate password
        if (isEmptyOrBlank(password)) {
            errors.push({ param: 'password', msg: 'Password is required and cannot be empty' });
        } else if (password.trim().length < 6) {
            errors.push({ param: 'password', msg: 'Password must be at least 6 characters long' });
        }

        // Could add name validation, but prompt only asks for email and password

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors
            });
        }

        // Create user
        const user = await createUser({ name, email: email.trim(), password });

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: user
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Login user
export const login = async (req, res) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { email, password } = req.body;

        // Use verifyCredentials to validate user email and password
        const user = await verifyCredentials(email, password);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        res.json({
            success: true,
            message: 'Login successful',
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};