'use client';

import { useEffect, useRef, useState } from 'react';

interface Star {
    x: number;
    y: number;
    z: number;
    size: number;
}

export default function StarField() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isTouch, setIsTouch] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Detect touch device
        const isTouchDevice = window.matchMedia('(hover: none)').matches;
        setIsTouch(isTouchDevice);

        let width = window.innerWidth;
        let height = window.innerHeight;
        let stars: Star[] = [];
        const numStars = 800;
        let mouseX = 0;
        let mouseY = 0;
        let scrollY = 0;
        let lastScrollY = 0;
        let scrollVelocity = 0;

        const init = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
            stars = [];
            for (let i = 0; i < numStars; i++) {
                stars.push({
                    x: Math.random() * width - width / 2,
                    y: Math.random() * height - height / 2,
                    z: Math.random() * width,
                    size: Math.random() * 2,
                });
            }
        };

        const animate = () => {
            ctx.fillStyle = '#030305';
            ctx.fillRect(0, 0, width, height);

            const cx = width / 2;
            const cy = height / 2;

            // Smooth scroll velocity decay
            scrollVelocity *= 0.92;

            stars.forEach((star) => {
                // Move stars
                star.z -= 0.5; // Speed
                if (star.z <= 0) {
                    star.z = width;
                    star.x = Math.random() * width - width / 2;
                    star.y = Math.random() * height - height / 2;
                }

                // Project 3D to 2D
                let offsetX, offsetY;

                if (isTouchDevice) {
                    // On touch: use scroll velocity for parallax (opposite direction)
                    offsetX = 0;
                    offsetY = scrollVelocity * 0.3; // Move opposite to scroll
                } else {
                    // On desktop: use mouse position
                    offsetX = mouseX * 0.1;
                    offsetY = mouseY * 0.1;
                }

                const x = (star.x - offsetX) / (star.z / width) + cx;
                const y = (star.y + offsetY) / (star.z / width) + cy;
                const size = (1 - star.z / width) * star.size * 2;

                if (x >= 0 && x < width && y >= 0 && y < height) {
                    const alpha = (1 - star.z / width);
                    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
                    ctx.beginPath();
                    ctx.arc(x, y, size, 0, Math.PI * 2);
                    ctx.fill();
                }
            });

            requestAnimationFrame(animate);
        };

        const handleResize = () => init();

        const handleMouseMove = (e: MouseEvent) => {
            if (!isTouchDevice) {
                mouseX = e.clientX - width / 2;
                mouseY = e.clientY - height / 2;
            }
        };

        const handleScroll = () => {
            if (isTouchDevice) {
                scrollY = window.scrollY;
                const delta = scrollY - lastScrollY;
                scrollVelocity = delta;
                lastScrollY = scrollY;
            }
        };

        init();
        animate();

        window.addEventListener('resize', handleResize);
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 z-0 pointer-events-none"
            style={{ opacity: 0.6 }}
        />
    );
}
