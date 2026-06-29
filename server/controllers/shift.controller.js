const Shift = require("../models/shift.model.js");
const genericController = require("./generic.controller");

module.exports = {
    getShifts: genericController.getAll(Shift),
    getShift: genericController.getOne(Shift),
    addShift: genericController.createOne(Shift),
    addShifts: genericController.createMany(Shift),
    updateShift: genericController.updateOne(Shift),
    deleteShift: genericController.deleteOne(Shift)
};