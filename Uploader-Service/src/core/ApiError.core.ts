import type { ApiResponse } from "./ApiResponse.util.js";

export enum ErrorType {
    BAD_TOKEN = 'BadTokenError',
    TOKEN_EXPIRED = 'TokenExpiredError',
    UNAUTHORIZED = 'AuthFailureError',
    ACCESS_TOKEN = 'AccessTokenError',
    INTERNAL = 'InternalError',
    NOT_FOUND = 'NotFoundError',
    NO_ENTRY = 'NoEntryError',
    NO_DATA = 'NoDataError',
    BAD_REQUEST = 'BadRequestError',
    FORBIDDEN = 'ForbiddenError',
    INVALID_ROUTE = 'InvalidRoute',

}


export class ApiError extends Error {
    constructor(public type: ErrorType, public message: string = 'error') {
        super(type)
    }

    public static getResponse(err: any): ApiResponse<null> {
        switch (err.type) {
            case ErrorType.BAD_REQUEST:
                return this.getApiErrorResponse(err.message, 400);
            case ErrorType.INVALID_ROUTE:
            case ErrorType.NOT_FOUND:
                return this.getApiErrorResponse(err.message, 404);
            case ErrorType.INTERNAL:
                return this.getApiErrorResponse(err.message, 500);
            default:
                console.log(err)
                return this.getApiErrorResponse('Internal server error', 500);
        }
    }

    private static getApiErrorResponse(message: string, statusCode: number): ApiResponse<null> {
        return {
            status: 'error',
            statusCode: statusCode,
            message: message,
            data: null
        }
    }
}

export class BadRequestError extends ApiError {
    constructor(message = 'Bad Request') {
        super(ErrorType.BAD_REQUEST, message);
    }
}

export class NotFoundError extends ApiError {
    constructor(message = 'Not Found') {
        super(ErrorType.NOT_FOUND, message);
    }
}

export class InValidRouteError extends ApiError {
    constructor(message = 'Invalid route') {
        super(ErrorType.INVALID_ROUTE, message);
    }
}

export class InternalError extends ApiError {
    constructor(message = 'Internal server error') {
        super(ErrorType.INTERNAL, message);
    }
}