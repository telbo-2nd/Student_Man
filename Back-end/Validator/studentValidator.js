const Joi = require("joi");
// Update student Schema
exports.updateStudentSchema = Joi.object({
    
    firstName: Joi.string().trim().max(50).optional(),

    lastName: Joi.string().trim().max(50).optional(),

    password: Joi.string().trim().min(6).optional(),
    
    phone: Joi.string().pattern(/^01[0-2,5]{1}[0-9]{8}$/).optional(),
});