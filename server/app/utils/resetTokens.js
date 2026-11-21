// Sending reset tokens to users that have forgotten their password

const crypto = require('crypto')
const PasswordResetToken  = require('../models/passwordResetToken')
const { sendPasswordResetEmail } = require('../mailer')

const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex')

exports.sha256 = sha256

exports.issueAndSendToken = async (user, ttlMs = 60 * 60 * 1000) => {
  const token = crypto.randomBytes(32).toString('hex')

  await PasswordResetToken.update(
    { usedAt: new Date() },
    { where: { user_id: user.id, usedAt: null } }
  )

  await PasswordResetToken.create({
    user_id: user.id,
    tokenHash: sha256(token),
    expiresAt: new Date(Date.now() + ttlMs),
  })

  await sendPasswordResetEmail(user.email, token)
}
/*
exports.issueAndSendToken = async (user, ttlMs = 30 * 60 * 1000) => {
  const token = crypto.randomBytes(32).toString('hex')

  await PasswordResetToken.sequelize.transaction(async (t) => {
    await PasswordResetToken.update(
      { usedAt: new Date() },
      { where: { user_id: user.id, usedAt: null }, transaction: t }
    )
    await PasswordResetToken.create(
      {
        user_id: user.id,
        tokenHash: sha256(token),
        expiresAt: new Date(Date.now() + ttlMs),
      },
      { transaction: t }
    )
  })

  // Runs after commit and isn't awaited, so response time doesn't reveal whether the account exists
  sendPasswordResetEmail(user.email, token).catch((err) =>
    console.error('Reset email failed for user', user.id, err.message)
  )
}

*/
