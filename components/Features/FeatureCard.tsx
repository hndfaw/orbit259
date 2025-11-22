'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ReactNode, useState, useEffect } from 'react';

interface FeatureCardProps {
    title: string;
    description: string;
    icon: ReactNode;
}

export default function FeatureCard({ title, description, icon }: FeatureCardProps) {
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
        ([latestX, latestY]: any[]) => `radial-gradient(600px circle at ${latestX + 150}px ${latestY + 150}px, rgba(99, 102, 241, 0.3), transparent 40%)`
    );

    function onMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
        if (isTouch) return;
        const { left, top, width, height } = currentTarget.getBoundingClientRect();
        x.set(clientX - left - width / 2);
        y.set(clientY - top - height / 2);
    }

    function onMouseLeave() {
        x.set(0);
        y.set(0);
    }

    const rotateX = useTransform(mouseYSpring, [-100, 100], [5, -5]);
    const rotateY = useTransform(mouseXSpring, [-100, 100], [-5, 5]);

    return (
        <motion.div
            style={{
                rotateX: isTouch ? 0 : rotateX,
                rotateY: isTouch ? 0 : rotateY,
                transformStyle: "preserve-3d"
            }}
            onMouseMove={onMouseMove}
            onMouseLeave={onMouseLeave}
            className="relative group h-full rounded-2xl"
        >
            {/* Spotlight Glow */}
            <motion.div
                className={`absolute -inset-px rounded-2xl transition-opacity duration-500 pointer-events-none ${isTouch ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                style={{
                    background: isTouch
                        ? "radial-gradient(600px circle at 50% 50%, rgba(99, 102, 241, 0.15), transparent 40%)"
                        : backgroundTransform
                }}
            />

            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative h-full p-8 rounded-2xl bg-[#030305]/90 border border-white/10 backdrop-blur-sm overflow-hidden transition-colors group-hover:bg-[#030305]/80">
                <div className="mb-4 text-indigo-400 p-3 bg-indigo-500/10 rounded-lg w-fit">
                    {icon}
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white">{title}</h3>
                <p className="text-white/60 leading-relaxed">
                    {description}
                </p>
            </div>
        </motion.div>
    );
}
