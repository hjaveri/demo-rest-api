import express from 'express';
import userRoutes from './routes/userRoutes.js';
import { initDatabase } from './config/database.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/users', userRoutes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to the REST API',
        endpoints: {
            signup: 'POST /users/signup',
            login: 'POST /users/login'
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!'
    });
});

// Start server
app.listen(PORT, async () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    
    // Initialize database after server starts
    try {
        await initDatabase();
        console.log('✅ Application ready to accept requests');
    } catch (error) {
        console.error('❌ Failed to initialize database:', error.message);
        process.exit(1);
    }
});

export default app;
