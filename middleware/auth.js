import jwt from 'jsonwebtoken';
import { findById } from '../models/User.js';

// Middleware to verify JWT token
export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'Access token required' 
        });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
        if (err) {
            return res.status(403).json({ 
                success: false, 
                message: 'Invalid or expired token' 
            });
        }

        // Add user info to request object
        req.user = user;
        next();
    });
};

// Middleware to check if user is admin (optional)
export const requireAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return res.status(403).json({ 
            success: false, 
            message: 'Admin access required' 
        });
    }
};

// Middleware to check if user owns the resource or is admin
export const requireOwnershipOrAdmin = (req, res, next) => {
    const userId = req.params.userId || req.params.id;
    const isOwner = req.user.id === parseInt(userId);
    const isAdmin = req.user.role === 'admin';

    if (isOwner || isAdmin) {
        next();
    } else {
        return res.status(403).json({ 
            success: false, 
            message: 'Access denied. You can only access your own resources.' 
        });
    }
};
