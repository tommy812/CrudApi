const express = require('express');
const router = express.Router();
const { getDocuments, uploadDocument, deleteDocument } = require('../controllers/document.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

router.use(protect);

router.get('/', getDocuments);
router.post('/', restrictTo('superadmin', 'manager'), upload.single('file'), uploadDocument);
router.delete('/:id', restrictTo('superadmin', 'manager'), deleteDocument);

module.exports = router;
