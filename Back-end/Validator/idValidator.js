const Joi= require("joi");
// ID Schema
exports.idSchema = Joi.string().hex().length(24).required();

exports.idParamSchema = Joi.object({
    id: exports.idSchema.required(),
});