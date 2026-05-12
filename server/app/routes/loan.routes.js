// Lainan routesit

const express = require('express');
const {createLoan, getUserLoans, getAllLoans} = require('../repositories/loanRepository');
const router = express.Router();

router.get('/', getAllLoans)

router.get('/:id', getUserLoans)

router.post('/', createLoan);

module.exports = router;