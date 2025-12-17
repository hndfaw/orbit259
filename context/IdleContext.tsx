'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

interface IdleContextType {
    isIdle: boolean;
    timeLeft: number;
    maxTime: number;
}

const IdleContext = createContext<IdleContextType>({
    isIdle: false,
    timeLeft: 15,
    maxTime: 15,
});

export const useIdle = () => useContext(IdleContext);

export function IdleProvider({ children }: { children: React.ReactNode }) {
    const MAX_TIME = 15; // 15 seconds
    const [timeLeft, setTimeLeft] = useState(MAX_TIME);
    const [isIdle, setIsIdle] = useState(false);

    const resetTimer = useCallback(() => {
        setTimeLeft(MAX_TIME);
        setIsIdle(false);
    }, []);

    useEffect(() => {
        // Event listeners for user activity
        const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];

        const handleActivity = () => {
            resetTimer();
        };

        // Throttle the event listener to avoid performance issues
        let timeout: NodeJS.Timeout;
        const throttledHandler = () => {
            if (!timeout) {
                timeout = setTimeout(() => {
                    handleActivity();
                    timeout = null!;
                }, 100);
            }
        };

        events.forEach(event => {
            window.addEventListener(event, throttledHandler);
        });

        return () => {
            events.forEach(event => {
                window.removeEventListener(event, throttledHandler);
            });
            if (timeout) clearTimeout(timeout);
        };
    }, [resetTimer]);

    useEffect(() => {
        const interval = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 0) {
                    setIsIdle(true);
                    return 0;
                }
                return prev - 0.1; // Update every 100ms
            });
        }, 100);

        return () => clearInterval(interval);
    }, []);

    return (
        <IdleContext.Provider value={{ isIdle, timeLeft, maxTime: MAX_TIME }}>
            {children}
        </IdleContext.Provider>
    );
}
