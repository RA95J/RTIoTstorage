// In here make some sort of authentication MW

//Ok, let's do this

const User = require('../models/userModel');

const requireAuth = (req, res, next) =>
  req.session.userId ? next() : res.sendStatus(401);

const requireRole = (...roles) => (req, res, next) => {
  //console.log('requireRole check:', { userRole: 'kuikka', allowed: roles });
  roles.includes(req.session.role) ? next() : res.sendStatus(403);
}

const canDeleteUser = async (req, res, next) => {
  try {
    const target = await User.findByPk(req.params.id);
    if (!target) return res.sendStatus(404);

    // nobody deletes themselves or a root
    if (target.id === req.session.userId) return res.status(403).json({ message: 'You cannot delete yourself' });
    if (target.role === 'root') return res.status(403).json({ message: 'Root cannot be deleted' });

    // only root can delete admins
    if (target.role === 'admin' && req.session.role !== 'root') {
      return res.status(403).json({ message: 'Only root can delete admins' });
    }

    next();
  } catch (err) {
    console.error('canDeleteUser error: ', error);
    res.sendStatus(500);
  }
};

const canCreateUser = (req, res, next) => {
  const { role } = req.body;
  const allowed = req.session.role === 'root'
    ? ['user', 'admin']      // root can create users and admins
    : ['user'];              // everyone else can only create users

  // no role given -> default to 'user'
  if (role === undefined) {
    req.body.role = 'user';
    return next();
  }

  if (typeof role !== 'string' || !allowed.includes(role)) {
    return res.status(403).json({ message: 'You are not allowed to create this role' });
  }

  next();
};

const canEditUser = async (req, res, next) => {
  try { 
    const target = await User.findByPk(req.params.id);
    if (!target) return res.sendStatus(404);

    const me = req.session.role;
    const isSelf = target.id === req.session.userId;
    const { role } = req.body;

    if (target.role === 'root' && !isSelf) {
      return res.status(403).json({ message: 'Root cannot be edited by others' });
    }
    if (target.role === 'admin' && me !== 'root' && !isSelf) {
      return res.status(403).json({ message: 'Only root can edit admins' });
    }

    const changingRole = role !== undefined && role !== target.role;

    if (changingRole) {
      if (isSelf) {
        return res.status(403).json({ message: 'You cannot change your own role' });
      }
      if (target.role === 'root') {
        return res.status(403).json({ message: 'Root role cannot be changed' });
      }

      const allowed = me === 'root' ? ['user', 'admin'] : ['user'];
      if (typeof role !== 'string' || !allowed.includes(role)) {
        return res.status(403).json({ message: 'You are not allowed to set this role' });
      }
    }

    next();
  } catch (error) {
    console.error('canEditUser error: ', error);
    res.sendStatus(500);
  }

};

module.exports = { requireAuth, requireRole, canDeleteUser, canCreateUser, canEditUser};