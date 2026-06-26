// Model & Schema
const { model, Schema } = require("mongoose");

// Req Bcrypt
const bcrypt = require("bcrypt");

// Req Dotenv
require("dotenv").config();

const OTP_LENGTH = Number(process.env.OTP_LENGTH) || 4;
const OTP_EXPIRES_IN = process.env.OTP_EXPIRES_IN ?? "10m";

// Schema
const studentSchema = new Schema(
    {
        firstName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50,
        },

        lastName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50,
        },

        email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        index: true,
        // @gm12ic1.asldkmklas
        match: [/^\S+@\S+\.\S+$/, "Invalid Email"],
        },

        password: {
        type: String,
        required: true,
        trim: true,
        minlength: 6,
        },

        phone: {
        type: String,
        required: true,
        match: [/^01[0-2,5]{1}[0-9]{8}$/, "Invalid Egyptian Phone Number"],
        },

        OTP: {
        type: String,
        minlength: OTP_LENGTH,
        maxlength: OTP_LENGTH,
        },

        OTPExpireAt: {
        type: Date,
        },

        isVerified: {
        type: Boolean,
        default: false,
        },

        resendOTP: {
        type: String,
        minlength: OTP_LENGTH,
        maxlength: OTP_LENGTH,
        },

        resendOTPExpireAt: {
        type: Date,
        },

        status: {
        type: String,
        enum: ["active", "suspended", "graduated"],
        default: "active",
        },
    },{ timestamps: true }
);

// Statics works on Model (Student.findByEmail)
// Methods works on Document (student.comparePassword)

    // Extra Function - findByEmail
    studentSchema.statics.findByEmail = function (email) {
    return this.findOne({ email });
    };
    // Extra Function - comparePassword
    studentSchema.methods.comparePassword =  function (password) {
    return bcrypt.compare(password, this.password);
    }
    // Hook - Pre Save (Hash Password)
    studentSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
    });

module.exports = model("Student", studentSchema);