// Lainan tuote routesit
// Kaikki kirjautuneet pystyvät käyttämään näitä reittejä
const express = require('express');
const {addLoanProduct, updateUserLoansQuantities} = require('../repositories/loanProductRepository');
const {requireAuth} = require('../middlewares/authMiddleware');
const router = express.Router();

router.use(requireAuth);

router.post('/', addLoanProduct);

router.put('/return',updateUserLoansQuantities)

module.exports = router;