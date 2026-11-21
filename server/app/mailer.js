// Set up for sending mail. Used for password returning
require('dotenv').config()
const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
})

exports.sendPasswordResetEmail = async (to, token) => {
  const link = `${process.env.APP_URL}/reset-password?token=${token}`

  await transporter.sendMail({
    from: `"RTIoTLabs" <${process.env.GMAIL_USER}>`,
    to,
    subject: 'Set your password',
    text: `Use this link to set your password (valid for 1 hour):\n${link}\n\nIf you didn't request this, ignore this email.`,
    html: `<p>Click below to set your password. This link expires in 1 hour.</p>
           <p><a href="${link}">Set password</a></p>
           <p>If you didn't request this, you can safely ignore this email.</p>`,
  })
}