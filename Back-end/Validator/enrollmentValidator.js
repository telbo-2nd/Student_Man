const Joi = require("joi");

// Hex 24-character check for Mongoose ObjectIds
const objectIdPattern = /^[0-9a-fA-F]{24}$/;

exports.createEnrollmentSchema = Joi.object({
    student: Joi.string().pattern(objectIdPattern).message("Invalid Student ID").optional(),
    course: Joi.string().pattern(objectIdPattern).message("Invalid Course ID").required(),
    status: Joi.string().valid("active", "completed", "cancelled").default("active").optional(),
    grade: Joi.number().min(0).max(100).optional(),
});

exports.updateEnrollmentSchema = Joi.object({
    status: Joi.string().valid("active", "completed", "cancelled").optional(),
    grade: Joi.number().min(0).max(100).optional(),
});
