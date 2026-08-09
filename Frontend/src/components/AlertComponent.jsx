import React, { useEffect } from 'react';
import {
    X,
    CheckCircle,
    AlertCircle,
    AlertTriangle,
    Info,
} from 'lucide-react';

import { AllState } from '../context/Context';
import reducerAction from '../utils/reducerActionUtil';

const DEFAULT_DURATION = 3000;

const ALERT_CONFIG = {
    success: {
        icon: CheckCircle,
        colors: {
            bg: 'bg-emerald-500/10',
            border: 'border-emerald-500/20',
            text: 'text-emerald-400',
            icon: 'text-emerald-400',
            progress: 'bg-emerald-400',
        },
    },

    error: {
        icon: AlertCircle,
        colors: {
            bg: 'bg-red-500/10',
            border: 'border-red-500/20',
            text: 'text-red-400',
            icon: 'text-red-400',
            progress: 'bg-red-400',
        },
    },

    warning: {
        icon: AlertTriangle,
        colors: {
            bg: 'bg-amber-500/10',
            border: 'border-amber-500/20',
            text: 'text-amber-400',
            icon: 'text-amber-400',
            progress: 'bg-amber-400',
        },
    },

    info: {
        icon: Info,
        colors: {
            bg: 'bg-blue-500/10',
            border: 'border-blue-500/20',
            text: 'text-blue-400',
            icon: 'text-blue-400',
            progress: 'bg-blue-400',
        },
    },
};

const getAlertConfig = (type) => {
    return ALERT_CONFIG[type] || ALERT_CONFIG.info;
};

const truncateMessage = (message, maxLength = 35) => {
    if (!message) return '';

    return message.length > maxLength
        ? `${message.substring(0, maxLength)}...`
        : message;
};

const AlertComponent = () => {
    const {
        state: { alertDetails },
        dispatch,
    } = AllState();
    const duration = alertDetails?.duration ?? DEFAULT_DURATION;
    const type = alertDetails?.type || 'info';
    const message = truncateMessage(alertDetails?.message);

    const { icon: Icon, colors } = getAlertConfig(type);
    useEffect(() => {
        if (!alertDetails || duration <= 0) return;

        const timer = setTimeout(() => {
            dispatch({
                type: reducerAction.alertDetailsSet,
                payload: null,
            });
        }, duration);

        return () => clearTimeout(timer);
    }, [alertDetails, duration, dispatch]);

    const handleClose = () => {
        dispatch({
            type: reducerAction.alertDetailsSet,
            payload: null,
        });
    };
    if (!alertDetails) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[100] w-[340px]">
            <div
                className={`
                    ${colors.bg}
                    ${colors.border}
                    border
                    rounded-xl
                    shadow-2xl
                    backdrop-blur-sm
                    overflow-hidden
                    animate-slide-in-right
                `}
            >
                {/* Alert Content */}
                <div className="flex items-center gap-3 px-3.5 py-3">

                    {/* Icon */}
                    <div className={`flex-shrink-0 ${colors.icon}`}>
                        <Icon size={18} />
                    </div>

                    {/* Message */}
                    <div className="flex-1 min-w-0">
                        <p
                            className={`
                                text-sm
                                font-medium
                                ${colors.text}
                            `}
                        >
                            {message}
                        </p>
                    </div>

                    {/* Close Button */}
                    <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Close alert"
                        className="
                            flex-shrink-0
                            p-0.5
                            rounded
                            text-gray-400
                            hover:text-white
                            hover:bg-white/10
                            transition-colors
                        "
                    >
                        <X size={15} />
                    </button>
                </div>

                {/* Progress Bar */}
                {duration > 0 && (
                    <div className={`h-1 w-full ${colors.bg}`}>
                        <div
                            className={`h-full ${colors.progress}`}
                            style={{
                                animation: `shrink ${duration}ms linear forwards`,
                            }}
                        />
                    </div>
                )}
            </div>

            {/* Animations */}
            <style>{`
                @keyframes slideInRight {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }

                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }

                @keyframes shrink {
                    from {
                        width: 100%;
                    }

                    to {
                        width: 0%;
                    }
                }

                .animate-slide-in-right {
                    animation: slideInRight 0.3s ease-out;
                }
            `}</style>
        </div>
    );
};

export default AlertComponent;