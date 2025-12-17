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
            setSeed(0);
            return;
        }

        const interval = setInterval(() => {
            setSeed(prev => prev + 1);
        }, 2000); // Change chaos pattern every 2 seconds

        return () => clearInterval(interval);
    }, [isIdle]);

    return (
        <span className={`inline-block ${className}`}>
            {text.split('').map((char, i) => (
                <motion.span
                    key={i}
                    className="inline-block"
                    animate={isIdle ? {
                        x: [0, (Math.random() - 0.5) * 10 * (1 + seed * 0.1), 0],
                        y: [0, (Math.random() - 0.5) * 10 * (1 + seed * 0.1), 0],
                        rotate: [0, (Math.random() - 0.5) * 15 * (1 + seed * 0.1), 0],
                        scale: [1, 1 + (Math.random() - 0.5) * 0.1, 1],
                    } : {
                        x: 0,
                        y: 0,
                        rotate: 0,
                        scale: 1
                    }}
                    transition={isIdle ? {
                        duration: 0.2 + Math.random() * 0.3,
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
