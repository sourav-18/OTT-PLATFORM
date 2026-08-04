export type ApiStatus = 'success' | 'error'


export interface ApiResponse<T> {
    status: ApiStatus
    statusCode: number
    message: string
    data: T
}
