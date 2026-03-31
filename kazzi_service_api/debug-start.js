// Debug script to start the server and check environment variables
console.log("Current working directory:", process.cwd());
console.log("Environment variables at startup:");
console.log("PORT:", process.env.PORT);
console.log("NODE_ENV:", process.env.NODE_ENV);

// Load dotenv manually
require('dotenv').config();
console.log("After dotenv.config():");
console.log("PORT:", process.env.PORT);
console.log("NODE_ENV:", process.env.NODE_ENV);

// Start the TypeScript server
require('ts-node/register');
require('./src/index.ts');