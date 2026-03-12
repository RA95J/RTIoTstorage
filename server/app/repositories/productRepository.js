// Product repository elifunctions on how to search update, create and delete products via sequelize

const Product = require('../models/productModel');

exports.findAllProducts = async (req, res) => {
    try{
        const data = await Product.findAll();
        res.status(200).send(data);
    }catch (error){
        res.status(500).send({message: "ERROR FINDING PRODUCTS: " + error.message})
    }
}