#!/usr/bin/env node

// Production start script for J&A AI
console.log('Starting J&A AI production server...');

// Set production environment
process.env.NODE_ENV = 'production';

// Import and start the server
import('./index.js').catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});