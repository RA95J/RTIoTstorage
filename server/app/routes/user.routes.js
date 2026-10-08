const express = require('express');
const {requireAuth, requireRole} = require('../middlewares/authMiddleware');
const {findAllUsers, findUsersLoans, createUser, updateUser, deleteUser} = require('../repositories/userRepository');
const router = express.Router();
// Vain Admin voi kyttää näitä reittejä
router.use(requireAuth, requireRole('admin'))

router.get('/', findAllUsers);

router.get("/:userId", findUsersLoans);

router.post('/users', createUser)

router.put('/users/:id', updateUser)

router.delete('/users/:id', deleteUser)

module.exports = router;