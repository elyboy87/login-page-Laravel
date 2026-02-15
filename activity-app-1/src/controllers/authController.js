const nodemailer = require('nodemailer');
const svgCaptcha = require('svg-captcha');

// Laravel API Base URL
const LARAVEL_API_URL = 'http://localhost:8000/api';

// Configure Nodemailer for Gmail
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL_USER || 'your-email@gmail.com',
        pass: process.env.GMAIL_PASS || 'your-app-password'
    }
});

// Log Gmail configuration on startup
console.log('Gmail Configuration:');
console.log('GMAIL_USER:', process.env.GMAIL_USER ? process.env.GMAIL_USER : 'NOT SET');
console.log('GMAIL_PASS:', process.env.GMAIL_PASS ? '***' : 'NOT SET');
console.log('Laravel API URL:', LARAVEL_API_URL);

class AuthController {
    constructor() {
        this.maxAttempts = 5;
        this.lockTime = 5 * 60 * 1000; // 5 minutes
    }

    generateCaptchaImage(req) {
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
        
        return captcha.data;
    }

    async login(req, res) {
        try {
            const { email, password, captcha } = req.body;

            // Check rate limiting from Laravel
            const isRateLimited = await this.checkRateLimit(email);
            if (isRateLimited) {
                const captchaImage = this.generateCaptchaImage(req);
                return res.status(429).render('login', { 
                    error: 'Too many login attempts. Please try again in 5 minutes.',
                    message: null,
                    captchaImage: captchaImage
                });
            }

            // Verify captcha
            const userCaptcha = captcha ? captcha.toUpperCase().trim() : '';
            const sessionCaptcha = req.session.captchaText ? req.session.captchaText.trim() : '';
            
            console.log('Captcha verification:', {
                userInput: userCaptcha,
                sessionStored: sessionCaptcha,
                match: userCaptcha === sessionCaptcha
            });
            
            const captchaMatch = userCaptcha && sessionCaptcha && userCaptcha === sessionCaptcha;
            if (!captchaMatch) {
                // Record attempt in Laravel
                await this.recordLoginAttempt(email, false);
                const captchaImage = this.generateCaptchaImage(req);
                return res.status(400).render('login', { 
                    error: 'Invalid captcha. Please try again.',
                    message: null,
                    captchaImage: captchaImage
                });
            }

            // Call Laravel API to login
            const loginResponse = await fetch(`${LARAVEL_API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const loginData = await loginResponse.json();

            if (!loginResponse.ok) {
                const captchaImage = this.generateCaptchaImage(req);
                
                if (loginResponse.status === 403 && loginData.requiresEmailConfirmation) {
                    // Email not confirmed
                    const emailSent = await this.sendConfirmationEmail(email, loginData.confirmationToken);
                    return res.status(200).render('login', { 
                        error: null,
                        message: 'Please confirm your email to complete login. Check your inbox.',
                        captchaImage: captchaImage
                    });
                }

                return res.status(loginResponse.status).render('login', { 
                    error: loginData.message || 'Login failed',
                    message: null,
                    captchaImage: captchaImage
                });
            }

            // Successful login
            const user = loginData.user;
            req.session.userId = user.id;
            req.session.userEmail = user.email;
            req.session.userName = user.name;
            req.session.captchaText = null;

            console.log('✅ User logged in via Laravel API:', user.email);
            return res.redirect('/auth/dashboard');
        } catch (error) {
            console.error('Login error:', error);
            const captchaImage = this.generateCaptchaImage(req);
            return res.status(500).render('login', { 
                error: 'An error occurred. Please try again.',
                message: null,
                captchaImage: captchaImage
            });
        }
    }

    async checkRateLimit(email) {
        try {
            const response = await fetch(`${LARAVEL_API_URL}/login-attempts/recent-failures`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, minutes: 5 })
            });

            const data = await response.json();
            const failedAttempts = data.failedAttempts || 0;
            
            // If 5 or more failed attempts in the last 5 minutes, rate limit
            return failedAttempts >= 5;
        } catch (error) {
            console.error('Error checking rate limit from Laravel:', error);
            return false;
        }
    }

    async recordLoginAttempt(email, success) {
        try {
            // Laravel records the attempt automatically on login attempt
            // This is called after captcha fails, so we just call the API
            // Note: Laravel's login endpoint already records attempts
            console.log(`Recording login attempt for ${email} - Success: ${success}`);
        } catch (error) {
            console.error('Error recording login attempt:', error);
        }
    }

    async sendConfirmationEmail(email, confirmationToken) {
        try {
            const confirmationLink = `http://localhost:3003/auth/confirm?email=${encodeURIComponent(email)}&token=${confirmationToken}`;

            const mailOptions = {
                from: process.env.GMAIL_USER || 'your-email@gmail.com',
                to: email,
                subject: 'Email Confirmation - Activity App',
                html: `
                    <h2>Welcome to Activity App!</h2>
                    <p>Please confirm your email address by clicking the link below:</p>
                    <a href="${confirmationLink}" style="background-color: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                        Confirm Email
                    </a>
                    <p>Or copy and paste this link:</p>
                    <p>${confirmationLink}</p>
                    <p>This link will expire in 24 hours.</p>
                `
            };

            console.log('Attempting to send confirmation email to:', email);
            const result = await transporter.sendMail(mailOptions);
            console.log('✅ Confirmation email sent successfully to:', email);
            return true;
        } catch (error) {
            console.error('❌ Error sending confirmation email:');
            console.error('Error message:', error.message);
            return false;
        }
    }

    generateCaptcha() {
        const captcha = Math.random().toString(36).substring(2, 8).toUpperCase();
        return captcha;
    }
}

module.exports = AuthController;