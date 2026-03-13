// Product repository elifunctions on how to search update, create and delete products via sequelize

const Product = require('../models/productModel');
const {Op} = require('sequelize');


exports.findAllProducts = async (req, res) => {
    try{
        const data = await Product.findAll();
        res.status(200).send(data);
    }catch (error){
        res.status(500).send({message: "ERROR FINDING PRODUCTS: " + error.message})
    }
}

exports.findProductsByName = async (req, res) => {
    try{
        const productName = req.params.name;
        var condition = productName ? {name: {[Op.like]: `%${productName}%`}} : null;

        const data = await Product.findAll({
            where: condition
        });
        if (!data.length) {
            return res.status(404).send({ message: "No products found." }); // Handling no results
        }

        res.status(200).send(data);
    }catch (error){
        res.status(500).send({message: "ERROR FINDING PRODUCTS: " + error.message})
    }
}

