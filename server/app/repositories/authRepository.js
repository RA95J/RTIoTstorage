const {User} = require('../models/associations');
const { verifyPassword, hashPassword } = require('../utils/password');
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' })
    }

    const user = await User.findOne({where: {username}});
    if (!user) {
      return res.status(401).json({message: 'Invalid username or password'});
    }

    let ok = false;
    // Check if pasword is hashed then allow pass, else hash correct password
    if (user.password_hash.startsWith('$2')){
      ok = verifyPassword(password, user.password_hash);
    }else if (user.password_hash === password) {
      ok = true
      user.password_hash = await hashPassword(password);
      await user.save();
    }

    if (!ok) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // NEW: create a fresh session and remember who this is
    req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({ message: 'Login failed' })
      }

      req.session.userId = user.id
      req.session.role = user.role

      return res.status(200).json({
        message: 'Login successful',
        user: { id: user.id, username: user.username, email: user.email, role: user.role }
      })
    })
  } catch (error) {
    console.error('LOGIN ERROR:', error)
    return res.status(500).json({ message: 'Login failed: ' + error.message })
  }
}

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('sid')      // must match the cookie name in your session config
    res.sendStatus(204)
  })
}

exports.me = async (req, res) => {
  const user = await User.findByPk(req.session.userId, {
    attributes: ['id', 'username', 'email', 'role']   // never send password_hash
  })

  if (!user) {
    return res.sendStatus(401)
  }

  res.json(user)
}