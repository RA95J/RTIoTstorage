const express = require('express');
const {requireAuth, requireRole, canDeleteUser, canCreateUser, canEditUser} = require('../middlewares/authMiddleware');
const {findAllUsers, findUsersLoans, createUser, updateUser, deleteUser} = require('../repositories/userRepository');
const router = express.Router();
// Vain Admin voi kyttää näitä reittejä
router.use(requireAuth, requireRole('admin', 'root'));

router.get('/', findAllUsers);

router.get("/:userId", findUsersLoans);

router.post('/',canCreateUser, createUser);

router.put('/:id',canEditUser, updateUser);

router.delete('/:id',canDeleteUser, deleteUser);

module.exports = router;