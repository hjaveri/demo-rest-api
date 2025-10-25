const jwt = require('jsonwebtoken');

// JWT secret key - in production, this should be stored in environment variables
const JWT_SECRET = process.env.JWT_SECRET || 'abctesttokenkey';

// JWT expiration time
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * Generate a JWT token for a user
 * @param {Object} user - User object containing id and email
 * @param {string|number} user.id - User ID
 * @param {string} user.email - User email
 * @returns {string} JWT token
 */
function generateToken(user) {
    const payload = {
        id: user.id,
        email: user.email
    };
    
    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN
    });
}

/**
 * Verify a JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object|null} Decoded token payload or null if invalid
 */
function verifyToken(token) {
  
        return jwt.verify(token, JWT_SECRET);

}

/**
 * Extract token from Authorization header
 * @param {string} authHeader - Authorization header value
 * @returns {string|null} Token or null if not found
 */
function extractTokenFromHeader(authHeader) {
    if (!authHeader) return null;
    
    const parts = authHeader.split(' ');
    if (parts.length === 2 && parts[0] === 'Bearer') {
        return parts[1];
    }
    
    return null;
}

/**
 * Middleware to authenticate JWT tokens
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = extractTokenFromHeader(authHeader);
    
    if (!token) {
        return res.status(401).json({ 
            error: 'Access token required' 
        });
    }
    
    const decoded = verifyToken(token);
    if (!decoded) {
        return res.status(403).json({ 
            error: 'Invalid or expired token' 
        });
    }
    
    req.user = decoded;
    next();
}

module.exports = {
    generateToken,
    verifyToken,
    extractTokenFromHeader,
    authenticateToken
};