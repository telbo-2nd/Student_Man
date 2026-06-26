// Req Joi
const Joi = require("joi");
const dotenv = require("dotenv").config();

// Register Schema
exports.registerSchema = Joi.object({
    firstName: Joi.string().trim().max(50).required(),
    lastName: Joi.string().trim().max(50).required(),

    email: Joi.string().email().trim().lowercase().required(),

    password: Joi.string().trim().min(6).required(),

    phone: Joi.string().pattern(/^01[0-2,5]{1}[0-9]{8}$/).required(),
});

// Login Schema
exports.loginSchema = Joi.object({
    email: Joi.string().email().trim().lowercase().required(),

    password: Joi.string().trim().min(6).required(),
});

// verify OTP Schema
const OTP_LENGTH = Number(process.env.OTP_LENGTH) || 4;
exports.verifyOTPSchema = Joi.object({
    email: Joi.string().email().trim().lowercase().required(),
    OTP: Joi.string().length(OTP_LENGTH).required(),
});

// Resend OTP Schema
exports.resendOTPSchema = Joi.object({
    email: Joi.string().email().trim().lowercase().required(),
});

// Forgot Password Schema
exports.forgotPasswordSchema = Joi.object({
    email: Joi.string().email().trim().lowercase().required(),
});

// Reset Password Schema
exports.resetPasswordSchema = Joi.object({
    email: Joi.string().email().trim().lowercase().required(),
    OTP: Joi.string().length(OTP_LENGTH).required(),
    newPassword: Joi.string().trim().min(6).required(),
});