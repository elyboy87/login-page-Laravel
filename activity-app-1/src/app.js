// Load environment variables FIRST before anything else
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const rateLimit = require('express-rate-limit');
const authRoutes = require('./routes/authRoutes');
const sequelize = require('./utils/db');
const User = require('./models/User');
const LoginAttempt = require('./models/LoginAttempt');
const mysql = require('mysql2/promise');

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(session({
    secret: 'your_secret_key',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true if using HTTPS
}));

// Rate limiting for login attempts
const loginLimiter = rateLimit({
    windowMs: 30 * 1000, // 30 seconds
    max: 5, // Limit each IP to 5 login attempts per windowMs
    message: 'Too many login attempts, please try again later.'
});

// Serve static files
app.use(express.static(__dirname + '/../public'));

// Routes
app.get('/', (req, res) => {
    res.redirect('/auth/login');
});
app.use('/auth', loginLimiter, authRoutes);

// Set view engine
app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');

// Ensure database exists, then sync models and start server
const PORT = process.env.PORT || 3003;
const DB_NAME = 'activity_app';
const DB_USER = 'root';
const DB_PASS = '';
const DB_HOST = 'localhost';

async function ensureDatabase() {
    try {
        // Create connection with timeout
        const connection = await Promise.race([
            mysql.createConnection({ 
                host: DB_HOST, 
                user: DB_USER, 
                password: DB_PASS,
                connectTimeout: 5000
            }),
            new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Database connection timeout')), 5000)
            )
        ]);
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
        await connection.end();
        console.log('Database connection successful');
    } catch (err) {
        console.warn('Warning: Could not connect to MySQL:', err.message);
        console.warn('Continuing without database creation. Make sure MySQL is running.');
    }
}

ensureDatabase()
    .then(() => sequelize.sync({ alter: true }))
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Failed to set up database:', err);
    });