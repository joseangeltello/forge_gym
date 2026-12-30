const bcrypt = require('bcryptjs');

const ROUNDS = 12;

class PasswordService {
  hash(plain) {
    return bcrypt.hash(plain, ROUNDS);
  }

  verify(plain, hash) {
    return bcrypt.compare(plain, hash);
  }
}

module.exports = new PasswordService();
