const fs = require('fs');
const path = require('path');
const Document = require('../models/document.model');

const getDocuments = async (req, res) => {
    try {
        const filter = {};
        if (req.query.employee) filter.employee = req.query.employee;
        if (req.query.restaurant) filter.restaurant = req.query.restaurant;
        const documents = await Document.find(filter)
            .populate('uploadedBy', 'firstName lastName')
            .sort({ createdAt: -1 });
        res.status(200).json(documents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const uploadDocument = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded.' });
        }
        const document = await Document.create({
            employee: req.body.employee,
            restaurant: req.body.restaurant || null,
            uploadedBy: req.user._id,
            name: req.body.name || req.file.originalname,
            type: req.body.type || 'other',
            filename: req.file.filename,
            originalName: req.file.originalname,
            mimeType: req.file.mimetype,
            sizeBytes: req.file.size,
            expiresAt: req.body.expiresAt || null,
            notes: req.body.notes || '',
        });
        res.status(201).json(document);
    } catch (error) {
        if (req.file) fs.unlink(req.file.path, () => {});
        res.status(500).json({ message: error.message });
    }
};

const deleteDocument = async (req, res) => {
    try {
        const document = await Document.findByIdAndDelete(req.params.id);
        if (!document) {
            return res.status(404).json({ message: 'Document not found' });
        }
        fs.unlink(path.join(__dirname, '..', 'uploads', document.filename), () => {});
        res.status(200).json({ message: 'Document deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getDocuments, uploadDocument, deleteDocument };
