// models/Role.js
const mongoose = require('mongoose');

const roleSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Role name is required'],
            trim: true,
        },
        description: {
            type: String,
            default: '',
        },
    },
    {
        timestamps: true, // Automatically adds createdAt and updatedAt fields
    }
);


const Role = mongoose.model("Role",roleSchema);

module.exports = Role;
