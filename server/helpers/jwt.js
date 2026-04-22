const jwt = require('jsonwebtoken');
const util = require('util');

const signAsync = util.promisify(jwt.sign);
const verifyAsync = util.promisify(jwt.verify);

// Override jwt.sign and jwt.verify to return promises

async function generateToken(payload) {
  return await jwt.signAsync(payload, process.env.JWT_SECRET);
}

async function verifyToken(token) {
  return await jwt.verifyAsync(token, process.env.JWT_SECRET);
}

module.exports = {
  generateToken,
  verifyToken,
};