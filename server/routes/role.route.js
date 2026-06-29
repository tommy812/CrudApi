const express = require("express")
const router = express.Router()
const {getRoles, getRole, addRole,addRoles, updateRole, deleteRole} = require("../controllers/role.controller.js")



router.get('/',  getRoles);
router.get('/:id', getRole);
router.post('/', addRole);
router.post('/bulk', addRoles);
router.put('/:id', updateRole);
router.delete('/:id', deleteRole);



module.exports = router;