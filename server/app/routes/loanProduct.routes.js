// Lainan tuote routesit

const express = require('express');
const {addLoanProduct, updateUserLoansQuantities} = require('../repositories/loanProductRepository');
const router = express.Router();

router.post('/', addLoanProduct);

router.put('/return',updateUserLoansQuantities)

module.exports = router;