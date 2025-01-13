const User = require("../models/user.model");
const genericController = require("./generic.controller");

module.exports = {
    getUsers: genericController.getAll(User),
    getUser: genericController.getOne(User),
    addUser: genericController.createOne(User),
    updateUser: genericController.updateOne(User),
    deleteUser: genericController.deleteOne(User)
};