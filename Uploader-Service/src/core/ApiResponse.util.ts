export type ApiStatus = 'success' | 'error'


export interface ApiResponse<T> {
    status: ApiStatus
    statusCode: number
    message: string
    data: T
}


export function getSuccessApiResponse<T>(message: string, statusCode: number, data: T): ApiResponse<T> {
    return {
        status: 'success',
        statusCode: statusCode,
        message: message,
        data: data
    }
}

