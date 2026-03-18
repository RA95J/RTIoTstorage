// // Controller for category model
// const CategoryModel = require('../models/categoryModel');

// const showAllCategories = async (request, response) => {
//     try {
//         const categories = await CategoryModel.getAllCategories(request.body);
//         response.status(200).json(categories);
//     } catch (error) {
//         response.status(500).json({ error: error.message });
//     }
// }



// module.exports = {
//     showAllCategories
// }