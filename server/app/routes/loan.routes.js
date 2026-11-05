// Lainan routesit
// Kakki kirjautuneet käyttäjät pystyvät käyttämään näitä reittejä
const express = require('express');
const {createLoan, getUserLoans, getAllLoans, getMyLoans, updateLoanStatus, updateLoanNote} = require('../repositories/loanRepository');
const {requireAuth, requireRole} = require('../middlewares/authMiddleware');
const router = express.Router();

router.use(requireAuth);

//Käyttäjä pystyy hakemaan omat lainat
router.get('/mine', getMyLoans);
//Paitsi admin voi hakemaan kaikki lainat
router.get('/', requireRole('admin', 'root'), getAllLoans);

router.get('/:id', requireRole('admin', 'root'), getUserLoans);

router.post('/', createLoan);

router.patch('/:id/status', updateLoanStatus);

router.patch('/:id/note', requireRole('admin', 'root'), updateLoanNote);

module.exports = router;