# Laravel API Endpoints Documentation

Your Laravel API is now running on `http://localhost:8000`

## Base URL
```
http://localhost:8000/api
```

## Authentication Endpoints

### 1. Register User
**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  },
  "confirmationToken": "random_token_string"
}
```

**Error Response (422):**
```json
{
  "success": false,
  "message": "Validation error",
  "errors": {
    "email": ["The email has already been taken."]
  }
}
```

---

### 2. Login User
**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Invalid Credentials (401):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

**Email Not Confirmed (403):**
```json
{
  "success": false,
  "message": "Email not confirmed. Please check your email.",
  "requiresEmailConfirmation": true
}
```

---

### 3. Confirm Email
**Endpoint:** `POST /api/auth/confirm-email`

**Request Body:**
```json
{
  "email": "user@example.com",
  "confirmationToken": "token_from_registration"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Email confirmed successfully",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

---

### 4. Get User
**Endpoint:** `POST /api/auth/user`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "isEmailConfirmed": true
  }
}
```

---

## Login Attempts Endpoints

### 5. Get Login Attempts
**Endpoint:** `POST /api/login-attempts/get`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "attempts": [
    {
      "id": 1,
      "email": "user@example.com",
      "attempt_time": "2026-02-15 10:30:00",
      "success": true,
      "created_at": "2026-02-15T10:30:00.000000Z",
      "updated_at": "2026-02-15T10:30:00.000000Z"
    }
  ],
  "count": 1
}
```

---

### 6. Get Recent Failed Attempts
**Endpoint:** `POST /api/login-attempts/recent-failures`

**Request Body:**
```json
{
  "email": "user@example.com",
  "minutes": 30
}
```

**Success Response (200):**
```json
{
  "success": true,
  "email": "user@example.com",
  "failedAttempts": 2,
  "timeWindow": "30 minutes"
}
```

---

### 7. Clear Login Attempts
**Endpoint:** `POST /api/login-attempts/clear`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login attempts cleared"
}
```

---

## Testing with Node.js

### Example: Register User
```javascript
fetch('http://localhost:8000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'password123',
    name: 'Test User'
  })
})
.then(res => res.json())
.then(data => console.log(data));
```

### Example: Login User
```javascript
fetch('http://localhost:8000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'password123'
  })
})
.then(res => res.json())
.then(data => console.log(data));
```

---

## Database Tables

### users
- `id` - bigint (auto-increment)  
- `email` - string (unique)
- `password` - string (hashed)
- `name` - string
- `isEmailConfirmed` - boolean (default: false)
- `confirmationToken` - string (nullable)
- `created_at` - timestamp
- `updated_at` - timestamp

### login_attempts
- `id` - bigint (auto-increment)
- `email` - string
- `attempt_time` - datetime
- `success` - boolean
- `created_at` - timestamp
- `updated_at` - timestamp

---

## Next Steps

1. ✅ Update your Node.js app to use these endpoints
2. ✅ Replace your local authentication with Laravel API calls
3. ✅ Implement email confirmation via Gmail SMTP
4. ✅ Add rate limiting for login attempts
