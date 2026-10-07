// In here make some sort of authentication MW

//Ok, let's do this

const requireAuth = (req, res, next) =>
  req.session.userId ? next() : res.sendStatus(401);

const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.session.role) ? next() : res.sendStatus(403);

module.exports = { requireAuth, requireRole};