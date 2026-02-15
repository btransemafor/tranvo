import React from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

const CosmicBackground = () => {
    const prefersReducedMotion = useReducedMotion();
    const { scrollY } = useScroll();

    // Parallax transforms - subtly move nebula layers based on scroll
    const y1 = useTransform(scrollY, [0, 1000], [0, prefersReducedMotion ? 0 : 100]);
    const y2 = useTransform(scrollY, [0, 1000], [0, prefersReducedMotion ? 0 : -50]);
    const rotate = useTransform(scrollY, [0, 2000], [0, prefersReducedMotion ? 0 : 15]);

    return (
        <div className="fixed inset-0 z-[-50] pointer-events-none overflow-hidden bg-cosmic-deep">
            {/* Deep Space Base Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#050510] via-[#0a0a1f] to-[#110f24]" />

            {/* Layer 1: Slow Moving Deep Nebula (Parallax + Pulse) */}
            <motion.div
                style={{ y: y1 }}
                animate={prefersReducedMotion ? { scale: 1, opacity: 0.3 } : { scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={prefersReducedMotion ? { duration: 0 } : { duration: 20, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-0 bg-gradient-to-tr from-cosmic-nebula-rich/20 via-transparent to-transparent blur-[120px] mix-blend-screen"
            />

            {/* Layer 2: Floating Aurora (Violet/Blue) */}
            <motion.div
                style={{ y: y2, rotate }}
                animate={prefersReducedMotion ? { scale: 1, x: 0 } : { scale: [1, 1.05, 1], x: [0, 20, 0] }}
                transition={prefersReducedMotion ? { duration: 0 } : { duration: 30, repeat: Infinity, ease: "linear" }}
                className="absolute top-[-20%] left-[-20%] w-[90vw] h-[90vw] rounded-full bg-cosmic-accent-violet/10 blur-[150px] mix-blend-screen"
            />
            <motion.div
                style={{ y: y1 }}
                animate={prefersReducedMotion ? { scale: 1, x: 0 } : { scale: [1, 1.1, 1], x: [0, -20, 0] }}
                transition={prefersReducedMotion ? { duration: 0 } : { duration: 25, repeat: Infinity, ease: "linear", delay: 2 }}
                className="absolute bottom-[-10%] right-[-10%] w-[70vw] h-[70vw] rounded-full bg-indigo-900/15 blur-[130px] mix-blend-screen"
            />

            {/* Sacred Geometry Overlays - The Mystical Element */}
            <div className="absolute inset-0 metatron-overlay opacity-40 mix-blend-overlay" />
            <div className="absolute inset-0 sacred-grid opacity-20 mix-blend-soft-light" />

            {/* High Density Star Fields */}
            <div className="absolute inset-0 stars-sm" />
            <div className="absolute inset-0 stars-md" />

            {/* Floating Dust / Noise Texture for 'Old Universe' Feel */}
            <div className="absolute inset-0 opacity-20 mix-blend-overlay"
                style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/stardust.png")' }}
            />
        </div>
    );
};

export default CosmicBackground;
