const { verifyToken } = require("../helpers/jwt");

async function authentication(req, res, next) {
  try {
    const { authorization } = req.headers;

    // Authorization header must exist
    if (!authorization) throw { name: 'Unauthorized', message: 'Invalid token' };

    const [bearerToken, token] = authorization.split(' ');

    // Authorization must be in the Bearer Token style
    if (bearerToken !== 'Bearer' || !token) throw { name: 'Unauthorized', message: 'Invalid token' }

    let user = await verifyToken(token)

    req.user = {id: user.id, username: user.username}
    
    next()
  } catch (e) {
    next(e)
  }
}

module.exports = authentication;