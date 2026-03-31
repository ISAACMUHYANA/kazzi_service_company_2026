// Simple start script that loads environment variables and starts the server
require('dotenv').config();
require('ts-node/register');
require('./src/index.ts');