//import {models} from "../models/index.js"

const db = require("../models/userModel");
const User = db.User;
const Op = db.Sequelize.Op;

exports.findAllUsers = async (req, res) => {
   try{
    const data = await User.   //No findAll() ????
    res.status(200).send(data);
   }catch (error){
      res.status(500).send({message: "ERROR FINDING USERS: " +  error.message});
   }
}


//const publicAttributes = {exclude: ["id"]};
// module.exports = (db) => {
//     const getAllUsers = async () => {
//         try {
//             const users = await User.findAll();
//             return users ? users.toJSON() : null;

//         }catch (error) {
//             console.error('Error finding all users: ', error)
//             throw error;
//         } 
//     };
// return {
//     getAllUsers
// };

// };


