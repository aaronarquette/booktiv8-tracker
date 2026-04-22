const bcrypt = require('bcryptjs');
const rounds = 10;

async function hashPassword(password) {
  const saltRounds = await bcrypt.genSalt(rounds);
  return await bcrypt.hash(password, saltRounds);
}

function hashPasswordSync(password) {
  const saltRounds = bcrypt.genSaltSync(rounds);
  return bcrypt.hash(password, saltRounds);
}

async function comparePassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword);
}

module.exports = {
  hashPassword,
  hashPasswordSync,
  comparePassword,
};