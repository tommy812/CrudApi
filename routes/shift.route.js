const express = require("express")
const router = express.Router()
const {getShifts, getShift, addShift, addShifts, updateShift, deleteShift} = require("../controllers/shift.controller.js")



router.get('/',  getShifts);
router.get('/:id', getShift);
router.post('/', addShift);
router.post('/bulk', addShifts);
router.put('/:id', updateShift);
router.delete('/:id', deleteShift);



module.exports = router;