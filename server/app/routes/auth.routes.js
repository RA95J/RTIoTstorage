const express = require('express');
const rateLimit = require('express-rate-limit');
const {login, logout, me, forgotPassword, setPassword} = require('../repositories/authRepository');
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,         // <-- saadä sopivaksi sen mukaan montako kertaa salasanaa saa vaihtaa 15 minuutissa
  legacyHeaders: false,
})

router.post('/forgot-password', resetLimiter, forgotPassword);
router.post('/set-password', resetLimiter, setPassword);
router.post('/login',resetLimiter, login);
router.post('/logout', logout);
router.get('/me', requireAuth, me);

module.exports = router