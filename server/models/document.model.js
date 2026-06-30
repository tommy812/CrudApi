const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Restaurant',
            default: null,
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        type: {
            type: String,
            enum: ['contract', 'visa', 'certificate', 'id', 'other'],
            default: 'other',
        },
        filename: {
            type: String,  // stored filename on disk / cloud key
            required: true,
        },
        originalName: {
            type: String,
            required: true,
        },
        mimeType: {
            type: String,
            default: '',
        },
        sizeBytes: {
            type: Number,
            default: 0,
        },
        expiresAt: {
            type: Date,
            default: null, // for visa expiry etc.
        },
        notes: {
            type: String,
            default: '',
        },
    },
    { timestamps: true }
);

documentSchema.index({ employee: 1 });

const Document = mongoose.model('Document', documentSchema);
module.exports = Document;
