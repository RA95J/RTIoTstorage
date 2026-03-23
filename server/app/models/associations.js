const Product = require('./productModel');
const Shelf = require('./shelfModel');
const ShelfProduct = require('./shelfProductModel');
const Category = require('./categoryModel');
const User = require('./userModel');
const Loan = require('./loanModel');
const LoanProduct = require('./loanProductModel');


//yksi liitostaulun rivi kuuluu yhdelle tuotteelle
ShelfProduct.belongsTo(Product, {
    foreignKey: 'product_id'
});
//yksi liitostaulun rivi kuuluu yhdelle hyllylle
ShelfProduct.belongsTo(Shelf, {
    foreignKey: 'shelf_id'
});
//yhdellä tuotteella voi olla monta liitostaulun riviä
Product.hasMany(ShelfProduct, {
    foreignKey: 'product_id'
});
//yhdellä hyllyllä voi olla monta liitostaulun riviä
Shelf.hasMany(ShelfProduct, {
    foreignKey: 'shelf_id'
});

//Yhdellä käyttäjällä on monta lainaa

User.hasMany(Loan, {
    foreignKey: 'user_id'
});

// Lainalla on vain yksi käyttäjä

Loan.belongsTo(User, {
    foreignKey: 'user_id'
});




//tuote voi olla monessa hyllyssä
Product.belongsToMany(Shelf, {
    through: ShelfProduct,
    foreignKey: 'product_id',
    otherKey: 'shelf_id'
});
//hyllyssä voi olla monta tuotetta
Shelf.belongsToMany(Product, {
    through: ShelfProduct,
    foreignKey: 'shelf_id',
    otherKey: 'product_id'
});

// tuote voi olla monnessa lainassa
Product.belongsToMany(Loan, {
    through: LoanProduct,
    foreignKey: 'product_id',
    otherKey: 'loan_id'
});

//Lainassa voi olla monta tuotetta
Loan.belongsToMany(Product, {
    through: LoanProduct,
    foreignKey: 'loan_id',
    otherKey: 'product_id'
});



//tuote kuuluu yhteen kategoriaan
Product.belongsTo(Category, {
    foreignKey: 'category_id'
});
//kategorialla voi olla monta tuotetta
Category.hasMany(Product, {
    foreignKey: 'category_id'
});

//kategorialla voi olla yläkategoria
Category.belongsTo(Category, {
    as: 'Parent',
    foreignKey: 'parent_id'
});
//kategorialla voi olla alakategorioita
Category.hasMany(Category, {
    as: 'Children',
    foreignKey: 'parent_id'
});





module.exports = {
    Product,
    Shelf,
    ShelfProduct,
    Category,
    User,
    Loan,
    LoanProduct
};