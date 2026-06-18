'use client';

import { useIdle } from '@/context/IdleContext';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface InteractiveTextProps {
    text: string;
    className?: string;
}

export default function InteractiveText({ text, className = "" }: InteractiveTextProps) {
    const { isIdle } = useIdle();
    const [seed, setSeed] = useState(0);

    // Increase chaos over time if idle
    useEffect(() => {
        if (!isIdle) {
            return;
        }

        const interval = setInterval(() => {
            setSeed(prev => prev + 1);
        }, 2000); // Change chaos pattern every 2 seconds

        return () => clearInterval(interval);
    }, [isIdle]);

    const activeSeed = isIdle ? seed : 0;

    return (
        <span className={`inline-block ${className}`}>
            {text.split('').map((char, i) => (
                <motion.span
                    key={i}
                    className="inline-block"
                    animate={isIdle ? {
                        x: [0, jitter(i, activeSeed, 1) * 10 * (1 + activeSeed * 0.1), 0],
                        y: [0, jitter(i, activeSeed, 2) * 10 * (1 + activeSeed * 0.1), 0],
                        rotate: [0, jitter(i, activeSeed, 3) * 15 * (1 + activeSeed * 0.1), 0],
                        scale: [1, 1 + jitter(i, activeSeed, 4) * 0.1, 1],
                    } : {
                        x: 0,
                        y: 0,
                        rotate: 0,
                        scale: 1
                    }}
                    transition={isIdle ? {
                        duration: 0.2 + (jitter(i, activeSeed, 5) + 0.5) * 0.3,
                        repeat: Infinity,
                        repeatType: "reverse",
                        ease: "easeInOut"
                    } : {
                        duration: 0.3
                    }}
                >
                    {char === ' ' ? '\u00A0' : char}
                </motion.span>
            ))}
        </span>
    );
}

function jitter(index: number, seed: number, salt: number) {
    return Math.sin((index + 1) * 12.9898 + (seed + 1) * 78.233 + salt * 37.719) * 0.5;
}
