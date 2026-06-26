const Joi = require("joi");

//creare course schema
exports.createCourseSchema = Joi.object({
    title: Joi.string().trim().max(120).required(),

    code: Joi.string().required(),

    description: Joi.string().max(2000).required(),

    durationHour: Joi.number().valid(3, 4, 5).default(3),
    
    price: Joi.number().required(),

    isPublished: Joi.boolean().default(false),
});

//update course schema
exports.updateCourseSchema = Joi.object({
    title: Joi.string().trim().max(120).optional(),

    description: Joi.string().max(2000).optional(),

    durationHour: Joi.number().valid(3, 4, 5).optional(),
    
    price: Joi.number().optional(),

    isPublished: Joi.boolean().optional(),
});