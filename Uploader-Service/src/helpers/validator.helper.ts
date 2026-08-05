import type { NextFunction, Request, Response } from "express";
import type Joi from "joi";
import { BadRequestError } from "../core/ApiError.core.js";

export enum ValidationSource {
    BODY = 'body',
    HEADER = 'headers',
    QUERY = 'query',
    PARAM = 'params',
}

const validator = (schema: Joi.Schema, source: ValidationSource = ValidationSource.BODY,) =>
    (req: Request, _res: Response, next: NextFunction): void => {
        const result = schema.validate(req[source]);
        if (!result.error) return next();
        const message = result.error.message.replace(/\\"|"/g, "");
        next(new BadRequestError(message)); 
    };

export default validator