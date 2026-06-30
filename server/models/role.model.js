const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Role name is required'],
            trim: true,
        },
        description: {
            type: String,
            default: '',
            trim: true,
        },
        color: {
            type: String,
            default: '#e5e7eb', // neutral grey
        },
        // Which restaurant this role belongs to (null = chain-wide)
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Restaurant',
            default: null,
        },
    },
    { timestamps: true }
);

const Role = mongoose.model('Role', roleSchema);
module.exports = Role;
