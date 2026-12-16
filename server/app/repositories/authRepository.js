
const {Op} = require('sequelize');
const sequelize = require('../models/index');
const {User, PasswordResetToken} = require('../models/associations');
const { verifyPassword, hashPassword , isValidPassword} = require('../utils/password');
const {sha256, issueAndSendToken} = require('../utils/resetTokens');

// POST /auth/forgot-password  { email }
exports.forgotPassword = async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase()

  // Same answer every time, so nobody can discover which emails exist
  res.json({ message: 'If that email is registered, a reset link has been sent.' })

  if (!email) return
  try {
    const user = await User.findOne({ where: { email } })
    if (user) await issueAndSendToken(user)
  } catch (err) {
    console.error('FORGOT PASSWORD ERROR:', err)
  }
}

// POST /auth/set-password  { token, password }
exports.setPassword = async (req, res) => {
  const { token, password } = req.body || {}

  if (typeof token !== 'string' || !isValidPassword(password)) {
    return res.status(400).json({ message: 'Invalid request. Password must be 8-72 characters.' })
  }

  try {
    const ok = await sequelize.transaction(async (t) => {
      const record = await PasswordResetToken.findOne({
        where: { tokenHash: sha256(token), usedAt: null, expiresAt: { [Op.gt]: new Date() } },
        transaction: t,
        lock: t.LOCK.UPDATE,
      })
      if (!record) return false

      const user = await User.findByPk(record.user_id, { transaction: t })
      if (!user) return false

      user.password_hash = await hashPassword(password)
      await user.save({ transaction: t })

      await PasswordResetToken.update(
        { usedAt: new Date() },
        { where: { user_id: user.id, usedAt: null }, transaction: t }
      )

            // NEW: log this user out everywhere (id lives in the JSON inside `data`)
      await sequelize.query(
        "DELETE FROM sessions WHERE JSON_UNQUOTE(JSON_EXTRACT(data, '$.userId')) = :id",
        { replacements: { id: user.id }, transaction: t }
      )

      return true
    })

    if (!ok) return res.status(400).json({ message: 'This link is invalid or has expired.' })
    res.json({ message: 'Password saved. You can now log in.' })
  } catch (err) {
    console.error('SET PASSWORD ERROR:', err)
    res.status(500).json({ message: 'Setting password failed' })
  }
}

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' })
    }

    const user = await User.findOne({where: {username: String(username).trim() }});
    if (!user) {
      return res.status(401).json({message: 'Invalid username or password'});
    }

    let ok = false;
    // Check if pasword is hashed then allow pass, else hash correct password
    if (user.password_hash.startsWith('$2')){
      // use await here, because otherwise everyone can log in
      ok = await verifyPassword(password, user.password_hash);
    }else if (user.password_hash === password) {
      ok = true
      user.password_hash = await hashPassword(password);
      await user.save();
    }

    if (!ok) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    // NEW: create a fresh session and remember who this is
    req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({ message: 'Login failed: ' + err.message})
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