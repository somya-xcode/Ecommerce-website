const crypto = require('crypto');

let developmentSecret;

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) {
    if (process.env.NODE_ENV === 'production' && process.env.JWT_SECRET.length < 32) {
      throw new Error('JWT_SECRET must be at least 32 characters in production');
    }
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be configured in production');
  }
  if (!developmentSecret) {
    developmentSecret = crypto.randomBytes(32).toString('hex');
  }
  return developmentSecret;
};

module.exports = getJwtSecret;
