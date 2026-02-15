# Activity App

## Overview
The Activity App is a web application that provides user authentication features, including login, captcha verification, and email confirmation. It is built using Node.js and Express, with EJS as the templating engine.

## Project Structure
```
activity-app
├── src
│   ├── controllers
│   │   └── authController.js
│   ├── routes
│   │   └── authRoutes.js
│   ├── views
│   │   └── login.ejs
│   ├── migrations
│   │   └── 001_create_users_table.js
│   ├── app.js
│   └── utils
│       └── captcha.js
├── package.json
└── README.md
```

## Features
- User login with email and password
- Captcha verification to prevent automated logins
- Email confirmation for account verification
- Rate limiting for login attempts to enhance security

## Installation
1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd activity-app
   ```
3. Install the dependencies:
   ```
   npm install
   ```

## Usage
1. Start the application:
   ```
   npm start
   ```
2. Open your browser and go to `http://localhost:3000` to access the login page.

## Configuration
- Ensure that you have a database set up and configured in your application.
- Update any necessary environment variables for email service and database connection.

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any improvements or bug fixes.

## License
This project is licensed under the MIT License.