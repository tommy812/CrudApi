const Product = require("../models/product.model.js");
const genericController = require("./generic.controller");

module.exports = {
    getProducts: genericController.getAll(Product),
    getProduct: genericController.getOne(Product),
    addProduct: genericController.createOne(Product),
    updateProduct: genericController.updateOne(Product),
    deleteProduct: genericController.deleteOne(Product)
};