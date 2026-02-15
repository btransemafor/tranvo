import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * SingleMemoryHeroAndVisuals
 * A mystical, cosmic hero section for memory/post detail pages.
 * Features layered backgrounds, stylized images, and floating sacred geometry.
 * 
 * @param {string} featuredImageSrc - The source URL for the main featured image
 * @param {string} insightText - The mystical text to display inside the crystal orb
 * @param {string} title - The title of the memory
 * @param {string} date - The formatted date/celestial cycle
 */
const SingleMemoryHeroAndVisuals = ({ featuredImageSrc, insightText, title, date, mood }) => {
    const { scrollY } = useScroll();

    // Parallax transforms for depths
    const nebulaY = useTransform(scrollY, [0, 1000], [0, 150]);
    const starsY = useTransform(scrollY, [0, 1000], [0, -100]);
    const orbY = useTransform(scrollY, [0, 1000], [0, -80]);

    return (
        <div className="relative w-full">
            {/* Background system moved to global level in MemoryReader.jsx */}

            {/* --- HERO CONTENT --- */}
            <section className="relative z-10 w-full pt-32 pb-10 px-4 flex flex-col items-center">
                {/* 2. HERO FEATURED IMAGE */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 40 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="relative w-full max-w-5xl mx-auto mb-16"
                >
                    <div className="relative rounded-3xl overflow-hidden border border-violet-500/20 shadow-[0_0_50px_rgba(168,85,247,0.3)] group">
                        {/* Image with Filters */}
                        <div className="relative aspect-[16/10] sm:aspect-video overflow-hidden">
                            <img
                                src={featuredImageSrc}
                                alt="Memory Visual"
                                className="w-full h-full object-cover"
                                style={{
                                    filter: 'brightness(0.8) contrast(1.1) saturate(0.65) hue-rotate(210deg) sepia(0.1)'
                                }}
                            />

                            {/* Inner Overlay Gradient */}
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_#1a0f2e_100%)] opacity-35 mix-blend-overlay" />

                            {/* Vignette */}
                            <div className="absolute inset-0 pointer-events-none"
                                style={{ background: 'radial-gradient(ellipse at center, transparent 40%, black 80%)', mixBlendMode: 'overlay' }}
                            />

                            {/* Inset Glow */}
                            <div className="absolute inset-0 border border-white/10 shadow-[inset_0_0_30px_rgba(167,139,250,0.2)] rounded-3xl" />
                        </div>
                    </div>

                    {/* Outer Glows */}
                    <div className="absolute -inset-10 bg-violet-600/10 blur-[100px] -z-10 rounded-full" />
                    <div className="absolute -inset-20 bg-fuchsia-600/5 blur-[120px] -z-20 rounded-full" />
                </motion.div>

                {/* 2.5 MOOD & DATE */}
                <motion.div
                    initial={{ opacity: 0, letterSpacing: "0.2em" }}
                    animate={{ opacity: 1, letterSpacing: "0.08em" }}
                    transition={{ delay: 0.8, duration: 2 }}
                    className="mt-8 text-center max-w-5xl px-4"
                >
                    {mood && (
                        <div className="flex flex-col items-center gap-4 mb-8">
                            <span className="text-4xl filter drop-shadow-[0_0_10px_rgba(167,139,250,0.6)] animate-pulse-slow">
                                {mood.icon}
                            </span>
                            <span className="text-xs font-space-grotesk tracking-[0.5em] text-violet-300/80 uppercase">
                                {mood.label}
                            </span>
                        </div>
                    )}

                    {date && (
                        <p className="text-[10px] md:text-sm font-space-grotesk tracking-[0.6em] text-violet-400 font-bold mb-6 uppercase opacity-60">
                            {date}
                        </p>
                    )}
                    <h1 className="text-4xl md:text-7xl lg:text-8xl font-cinzel leading-[1.1] text-transparent bg-clip-text bg-gradient-to-b from-white via-purple-200 to-amber-200 drop-shadow-[0_0_30px_rgba(167,139,250,0.4)]">
                        {title}
                    </h1>
                </motion.div>

                {/* 3. CRYSTAL ORB REMOVED */}

                {/* 4. RUNIC/CONSTELLATION DIVIDER */}
                <div className="w-full max-w-lg h-12 my-12 flex items-center justify-center opacity-60 space-x-4">
                    <div className="h-px flex-1 bg-gradient-to-l from-violet-500/50 to-transparent" />
                    <div className="flex items-center gap-2">
                        <svg width="60" height="20" viewBox="0 0 60 20" className="drop-shadow-[0_0_8px_#a78bfa]">
                            <path d="M5,10 L15,10 L20,5 L30,15 L40,10 L55,10" fill="none" stroke="#facc15" strokeWidth="1" strokeLinecap="round" />
                            <circle cx="20" cy="5" r="1.5" fill="#a78bfa" />
                            <circle cx="30" cy="15" r="1.5" fill="#a78bfa" />
                            <circle cx="40" cy="10" r="1.5" fill="#a78bfa" />
                        </svg>
                    </div>
                    <div className="h-px flex-1 bg-gradient-to-r from-violet-500/50 to-transparent" />
                </div>
            </section>

            <style jsx>{`
                .stars-overlay {
                    background-image: 
                        radial-gradient(1px 1px at 20px 30px, #eee, rgba(0,0,0,0)),
                        radial-gradient(1px 1px at 40px 70px, #fff, rgba(0,0,0,0)),
                        radial-gradient(2px 2px at 50px 160px, #ddd, rgba(0,0,0,0)),
                        radial-gradient(2px 2px at 90px 40px, #fff, rgba(0,0,0,0)),
                        radial-gradient(1px 1px at 130px 80px, #fff, rgba(0,0,0,0));
                    background-repeat: repeat;
                    background-size: 250px 250px;
                }
                @keyframes pulse-slow {
                    0%, 100% { transform: scale(1); filter: brightness(1); }
                    50% { transform: scale(1.02); filter: brightness(1.15); }
                }
                .animate-pulse-slow {
                    animation: pulse-slow 6s ease-in-out infinite;
                }
                @keyframes spin-slow {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .animate-spin-slow {
                    animation: spin-slow 25s linear infinite;
                }
            `}</style>
        </div>
    );
};

export default SingleMemoryHeroAndVisuals;
