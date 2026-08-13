import Joi from "joi";



const mongodbId = Joi.string().pattern(/^[0-9a-fA-F]{24}$/).messages({
    "string.base": "{#key} should be text",
    "string.pattern.base": "{#key} should be valid",
    "any.required": "{#key} is required",
    "string.empty": "{#key} must not be empty",
});

const constantValidation = { mongodbId };
export default constantValidation;