// In your route files
// const express = require('express')
// const router = express.Router();
// const db = require('../config/db.config'); // This is the exported pool


// // // Display all users 
// // router.get('/users', (request, response) => {
// //     db.query('SELECT * FROM app_user', (error, result) => {
// //         if (error) throw error;
// //         response.send(result);
// //     });
// // }); 

// // Display all users 
// router.get('/users', async (request, response) => {
//     try {
//         const [results, fields] = await db.query('SELECT * FROM app_user');
//         response.send(results);
//     } catch (error) {
//         response.status(500).send({ error: 'Database error' });
//     }
// });
// module.exports = router; // Export the router

const express = require('express');
const {findAllUsers, findUsersLoans} = require('../repositories/userRepository');
const router = express.Router();

router.get('/users', findAllUsers);

router.get("/users/:userId", findUsersLoans);

module.exports = router;