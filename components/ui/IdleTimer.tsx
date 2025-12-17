'use client';

import { useIdle } from '@/context/IdleContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function IdleTimer() {
    const { timeLeft, maxTime, isIdle } = useIdle();

    // Calculate progress (0 to 1)
    const progress = Math.max(0, timeLeft / maxTime);
    const circumference = 2 * Math.PI * 18; // radius 18

    return (
        <AnimatePresence>
            {!isIdle && timeLeft < maxTime && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="fixed top-6 right-6 z-50 pointer-events-none mix-blend-difference"
                >
                    <svg className="transform -rotate-90 w-12 h-12">
                        {/* Background Circle */}
                        <circle
                            cx="24"
                            cy="24"
                            r="18"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="transparent"
                            className="text-white/10"
                        />
                        {/* Progress Circle */}
                        <motion.circle
                            cx="24"
                            cy="24"
                            r="18"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="transparent"
                            className="text-indigo-500"
                            strokeDasharray={circumference}
                            strokeDashoffset={circumference * (1 - progress)}
                            strokeLinecap="round"
                        />
                    </svg>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
