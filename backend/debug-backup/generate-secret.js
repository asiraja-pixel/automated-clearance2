// Generate a new secure JWT secret
const crypto = require('crypto');
const secret = crypto.randomBytes(64).toString('hex');
console.log('New JWT_SECRET:');
console.log(secret);
console.log('');
console.log('Add this to your .env file as:');
console.log('JWT_SECRET=' + secret);
