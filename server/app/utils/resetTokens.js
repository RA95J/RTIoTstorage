// Sending reset tokens to users that have forgotten their password

const crypto = require('crypto')
const { PasswordResetToken } = require('../models/passwordResetToken')
const { sendPasswordResetEmail } = require('../mailer')

const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex')

exports.sha256 = sha256

exports.issueAndSendToken = async (user, ttlMs = 60 * 60 * 1000) => {
  const token = crypto.randomBytes(32).toString('hex')

  await PasswordResetToken.update(
    { usedAt: new Date() },
    { where: { userId: user.id, usedAt: null } }
  )

  await PasswordResetToken.create({
    userId: user.id,
    tokenHash: sha256(token),
    expiresAt: new Date(Date.now() + ttlMs),
  })

  await sendPasswordResetEmail(user.email, token)
}
