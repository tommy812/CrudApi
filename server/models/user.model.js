// models/Employee.js
const mongoose = require('mongoose');

// Define DepartmentEnum within the same file
const DepartmentEnum = ['Front of House', 'Back of House'];

const userSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: [true, 'First name is required'],
            trim: true,
        },
        lastName: {
            type: String,
            required: [true, 'Last name is required'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            trim: true,
            lowercase: true,
            match: [/.+\@.+\..+/, 'Please fill a valid email address'],
        },
        phoneNumber: {
            type: String,
            trim: true,
            default: '',
        },
        role: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Role',
            required: [true, 'Role reference is required'],
        },
        department: {
            type: String,
            enum: DepartmentEnum,
            required: [true, 'Department is required'],
        },
        hireDate: {
            type: Date,
            required: [true, 'Hire date is required'],
        },
        status: {
            type: String,
            enum: ['active', 'inactive'],
            default: 'active',
        },
        // Additional fields like address, salary, etc., can be added here
    },
    {
        timestamps: true,
    }
);


const User = mongoose.model("User",userSchema);

module.exports = User;