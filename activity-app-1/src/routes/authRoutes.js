const express = require('express');
const AuthController = require('../controllers/authController');
const fetch = require('node-fetch');
const svgCaptcha = require('svg-captcha');

const router = express.Router();
const authController = new AuthController();
const LARAVEL_API_URL = 'http://localhost:8000/api';

router.get('/login', (req, res) => {
    // Generate fresh captcha for each login page load
    const captcha = svgCaptcha.create({
        size: 6,
        ignoreChars: '0o1i',
        noise: 3,
        color: true,
        background: '#fff',
        width: 120,
        height: 50
    });
    
    // Store captcha text in session (uppercase for case-insensitive comparison)
    req.session.captchaText = captcha.text.toUpperCase();
    req.session.captchaImage = captcha.data;
    
    res.render('login', { 
        error: null,
        message: null,
        captchaImage: captcha.data
    });
});

router.post('/login', authController.login.bind(authController));

// Signup GET route
router.get('/signup', (req, res) => {
    res.render('signup', { 
        error: null,
        message: null
    });
});

// Signup POST route
router.post('/signup', async (req, res) => {
    try {
        const { email, password, confirmPassword, name } = req.body;

        // Validation
        if (!email || !password || !confirmPassword || !name) {
            return res.status(400).render('signup', {
                error: 'All fields are required.',
                message: null
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).render('signup', {
                error: 'Passwords do not match.',
                message: null
            });
        }

        if (password.length < 6) {
            return res.status(400).render('signup', {
                error: 'Password must be at least 6 characters long.',
                message: null
            });
        }

        // Call Laravel API to register
        console.log('Calling Laravel API:', `${LARAVEL_API_URL}/auth/register`);
        console.log('Payload:', { email, password: '***', name });
        
        const signupResponse = await fetch(`${LARAVEL_API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, name })
        });

        const signupData = await signupResponse.json();
        
        console.log('Laravel Response Status:', signupResponse.status);
        console.log('Laravel Response Data:', signupData);

        if (!signupResponse.ok) {
            const errorMsg = signupData.errors?.email?.[0] || signupData.message || 'Registration failed';
            return res.status(signupResponse.status).render('signup', {
                error: errorMsg,
                message: null
            });
        }

        // Send confirmation email
        const confirmationToken = signupData.confirmationToken;
        await authController.sendConfirmationEmail(email, confirmationToken);

        res.status(201).render('signup', {
            error: null,
            message: 'Account created successfully! Please check your email to confirm your account.'
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).render('signup', {
            error: 'An error occurred during registration. Please try again.',
            message: null
        });
    }
});


// API endpoint to generate fresh captcha image
router.get('/captcha-image', (req, res) => {
    const captcha = svgCaptcha.create({
        size: 6,
        ignoreChars: '0o1i',
        noise: 3,
        color: true,
        background: '#fff',
        width: 120,
        height: 50
    });
    
    // Store new captcha text in session (uppercase for case-insensitive comparison)
    req.session.captchaText = captcha.text.toUpperCase();
    
    res.type('svg');
    res.send(captcha.data);
});

// Seed test user (for development only)
router.get('/seed-user', async (req, res) => {
    try {
        const hashedPassword = await bcrypt.hash('password123', 10);
        const user = await User.create({
            email: 'test@example.com',
            password: hashedPassword,
            isEmailConfirmed: true
        });
        res.json({ 
            message: 'Test user created successfully',
            user: { email: user.email }
        });
    } catch (error) {
        console.error('Seed user error:', error);
        let errorMessage = error.message;
        if (error.errors && Array.isArray(error.errors)) {
            errorMessage = error.errors.map(e => e.message).join(', ');
        }
        res.status(500).json({ 
            error: errorMessage,
            details: error.errors || null
        });
    }
});

// Email confirmation route
router.get('/confirm', async (req, res) => {
    try {
        const { email, token } = req.query;
        
        if (!email || !token) {
            return res.status(400).render('login', {
                error: 'Invalid confirmation link.',
                message: null,
                captchaImage: ''
            });
        }

        // Call Laravel API to confirm email
        const confirmResponse = await fetch(`${LARAVEL_API_URL}/auth/confirm-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, confirmationToken: token })
        });

        const confirmData = await confirmResponse.json();

        if (!confirmResponse.ok) {
            return res.status(confirmResponse.status).render('login', {
                error: confirmData.message || 'Invalid or expired confirmation link.',
                message: null,
                captchaImage: ''
            });
        }

        res.status(200).render('login', {
            error: null,
            message: 'Email confirmed successfully! You can now login.',
            captchaImage: ''
        });
    } catch (error) {
        console.error('Confirmation error:', error);
        res.status(500).render('login', {
            error: 'An error occurred during email confirmation.',
            message: null,
            captchaImage: ''
        });
    }
});

// Dashboard/protected route (after successful login)
router.get('/dashboard', (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/auth/login');
    }
    res.render('dashboard', {
        userEmail: req.session.userEmail,
        userName: req.session.userName || 'User'
    });
});

// Logout route
router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send('Could not log out.');
        }
        res.redirect('/auth/login');
    });
});

// Test email endpoint (for development only)
router.get('/test-email', async (req, res) => {
    try {
        const testUser = await User.findOne({ where: { email: 'test@example.com' } });
        if (!testUser) {
            return res.status(404).json({ error: 'Test user not found. Create one first at /auth/seed-user' });
        }
        
        const authController = new (require('../controllers/authController'))();
        console.log('\n--- Testing Email Send ---');
        const emailSent = await authController.sendConfirmationEmail(testUser);
        
        if (emailSent) {
            return res.json({ 
                success: true, 
                message: '✅ Email sent successfully! Check your inbox.',
                email: testUser.email
            });
        } else {
            return res.status(500).json({ 
                success: false, 
                error: '❌ Failed to send email. Check server logs for details.'
            });
        }
    } catch (error) {
        console.error('Test email error:', error);
        res.status(500).json({ 
            error: error.message,
            details: error
        });
    }
});

module.exports = router;