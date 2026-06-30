const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: [true, 'First name is required'],
            trim: true,
        },
        middleName: {
            type: String,
            trim: true,
            default: '',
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
            match: [/.+\@.+\..+/, 'Please provide a valid email address'],
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [8, 'Password must be at least 8 characters'],
            select: false, // never returned in queries by default
        },
        phoneNumber: {
            type: String,
            trim: true,
            default: '',
        },
        // Auth role: controls system access level
        authRole: {
            type: String,
            enum: ['superadmin', 'manager', 'staff'],
            default: 'staff',
        },
        // Job roles (e.g. Chef, FOH, Manager) — references Role documents
        jobRoles: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Role',
            },
        ],
        // Restaurants this employee is assigned to
        restaurants: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Restaurant',
            },
        ],
        payrate: {
            type: Number,
            required: [true, 'Pay rate is required'],
            min: [0, 'Pay rate cannot be negative'],
            default: 0,
        },
        minHoursPerWeek: {
            type: Number,
            default: 0,
            min: [0, 'Minimum hours cannot be negative'],
        },
        maxHoursPerWeek: {
            type: Number,
            default: 48,
            min: [0, 'Maximum hours cannot be negative'],
        },
        hireDate: {
            type: Date,
            default: null,
        },
        status: {
            type: String,
            enum: ['active', 'inactive'],
            default: 'active',
        },
        profilePicture: {
            type: String,
            default: '',
        },
        // Emergency contact
        emergencyContact: {
            name:  { type: String, default: '' },
            phone: { type: String, default: '' },
            relation: { type: String, default: '' },
        },
        // Password reset
        passwordResetToken:   { type: String, select: false },
        passwordResetExpires: { type: Date,   select: false },
    },
    { timestamps: true }
);

// Virtual: full name
userSchema.virtual('fullName').get(function () {
    return [this.firstName, this.middleName, this.lastName]
        .filter(Boolean)
        .join(' ');
});

// Hash password before save
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Instance method: compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;
