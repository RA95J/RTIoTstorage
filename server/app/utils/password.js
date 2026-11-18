// Password hasher

const bcrypt = require('bcrypt');

const ROUNDS = 12;

exports.hashPassword = (plain) => bcrypt.hash(plain, ROUNDS);
exports.verifyPassword = (plain, hash) => bcrypt.compare(plain, hash);

// bcrypt only reads the first 72 bytes, so cap the length
exports.isValidPassword = (p) =>
  typeof p === 'string' && p.length >= 8 && Buffer.byteLength(p, 'utf8') <= 72
 