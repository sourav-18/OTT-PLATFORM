export const alertType = {
    success: 'success',
    error: 'error',
    warning: 'warning',
    info: 'info',
}

export const getAlertPayload = (message, type = 'info') => {
    return{
        type:type,
        message:message,
    }
}