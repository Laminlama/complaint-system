const jwt = require('jsonwebtoken');

function signJwt(user) {
  const payload = {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    name: user.name,
  };

  return jwt.sign(payload, process.env.JWT_SECRET || 'dev_secret', {
    expiresIn: '7d',
  });
}

module.exports = { signJwt };

