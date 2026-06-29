const Role = require("../models/role.model.js");
const genericController = require("./generic.controller");

module.exports = {
    getRoles: genericController.getAll(Role),
    getRole: genericController.getOne(Role),
    addRole: genericController.createOne(Role),
    addRoles: genericController.createMany(Role),
    updateRole: genericController.updateOne(Role),
    deleteRole: genericController.deleteOne(Role)
};