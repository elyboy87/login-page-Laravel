const { createHmac } = require('crypto');

const SECRET_KEY = 'your_secret_key';

function generateCaptcha() {
    const captcha = Math.random().toString(36).substring(2, 8).toUpperCase();
    const hash = createHmac('sha256', SECRET_KEY)
        .update(captcha)
        .digest('hex');
    return { captcha, hash };
}

function verifyCaptcha(userInput, hash) {
    if (!userInput || !hash) return false;
    
    const userHash = createHmac('sha256', SECRET_KEY)
        .update(userInput.toUpperCase())
        .digest('hex');
    return userHash === hash;
}

module.exports = {
    generateCaptcha,
    verifyCaptcha,
};