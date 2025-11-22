'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ReactNode, useState, useEffect } from 'react';

interface ServiceCardProps {
    title: string;
    description: string;
    icon: ReactNode;
    features: string[];
    index: number;
}

export default function ServiceCard({ title, description, icon, features, index }: ServiceCardProps) {
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x, { stiffness: 500, damping: 100 });
    const mouseYSpring = useSpring(y, { stiffness: 500, damping: 100 });

    const [isTouch, setIsTouch] = useState(false);

    useEffect(() => {
        setIsTouch(window.matchMedia('(hover: none)').matches);
    }, []);

    // Always call useTransform (hooks must not be conditional)
    const backgroundTransform = useTransform(
        [mouseXSpring, mouseYSpring],
        ([latestX, latestY]: any[]) => `radial-gradient(600px circle at ${latestX}px ${latestY}px, rgba(99, 102, 241, 0.3), transparent 40%)`
    );

    function onMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
        if (isTouch) return;
        const { left, top } = currentTarget.getBoundingClientRect();
        x.set(clientX - left);
        y.set(clientY - top);
    }

    function onMouseLeave() {
        x.set(0);
        y.set(0);
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            onMouseMove={onMouseMove}
            onMouseLeave={onMouseLeave}
            className="group relative rounded-3xl bg-[#030305]/90 border border-white/10 hover:bg-[#030305]/80 transition-colors overflow-hidden h-full"
        >
            {/* Spotlight Glow */}
            <motion.div
                className={`absolute -inset-px rounded-3xl transition-opacity duration-500 pointer-events-none ${isTouch ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                style={{
                    background: isTouch
                        ? "radial-gradient(600px circle at 50% 50%, rgba(99, 102, 241, 0.15), transparent 40%)"
                        : backgroundTransform
                }}
            />

            <div className="relative z-10 p-8 h-full flex flex-col">
                <div className="mb-6 p-4 bg-indigo-500/10 rounded-2xl w-fit text-indigo-400 group-hover:scale-110 transition-transform duration-300">
                    {icon}
                </div>

                <h3 className="text-2xl font-bold mb-4 text-white">{title}</h3>
                <p className="text-white/60 mb-8 leading-relaxed flex-grow">
                    {description}
                </p>

                <ul className="space-y-3 mt-auto">
                    {features.map((feature, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-white/40">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                            {feature}
                        </li>
                    ))}
                </ul>
            </div>
        </motion.div>
    );
}
