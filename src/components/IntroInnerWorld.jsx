import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, Fingerprint, X } from 'lucide-react';
import { cn } from '../components/EmotionalUniverse'; // Ensure utils are importable
import MysticalLetterCard from './MysticalLetterCard';

// --- UTILITY ---
function classNames(...classes) {
    return classes.filter(Boolean).join(' ');
}

// --- COMPONENTS ---

const PillButton = ({ text, delay }) => (
    <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.8, ease: "easeOut" }}
        whileHover={{ scale: 1.05, rotate: 2, boxShadow: "0 0 25px rgba(167, 139, 250, 0.4)" }}
        className="group relative px-6 md:px-8 py-3 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden transition-all duration-300"
    >
        <span className="relative z-10 flex items-center gap-2 font-inter text-xs md:text-sm tracking-widest text-purple-100/90 uppercase group-hover:text-white transition-colors">
            <span className="text-cosmic-accent-gold opacity-80 group-hover:opacity-100">⋆</span>
            {text}
        </span>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-500/20 to-transparent translate-x-[-150%] group-hover:translate-x-[150%] transition-transform duration-700 ease-in-out" />
    </motion.button>
);
const IntroInnerWorld = () => {
    const { t } = useLanguage();
    const [isLetterOpen, setIsLetterOpen] = useState(false);
    const [isUnsealed, setIsUnsealed] = useState(sessionStorage.getItem('intro_letter_unsealed') === 'true');

    const handleUnseal = () => {
        setIsUnsealed(true);
        setIsLetterOpen(true);
        sessionStorage.setItem('intro_letter_unsealed', 'true');
    };

    return (
        <>
            <section className="relative w-full min-h-screen flex flex-col justify-center overflow-hidden bg-transparent perspective-1000">
                {/* Content Container */}
                <div className="relative z-10 container mx-auto px-6 md:px-12 lg:px-20 h-full flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-8 pt-20 lg:pt-0">

                    {/* --- Left Column: Narrative --- */}
                    <div className="w-full lg:w-3/5 flex flex-col justify-center space-y-10 lg:space-y-12">

                        {/* Top Label */}
                        <div className="space-y-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 0.8 }}
                                transition={{ duration: 1.5, delay: 0.2 }}
                                className="flex items-center gap-4"
                            >
                                <div className="h-px w-12 md:w-16 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
                                <h2 className="text-[9px] md:text-xs font-inter tracking-[0.3em] uppercase text-purple-200/80 shadow-cosmic-glow">
                                    {t.intro.sub_heading}
                                </h2>
                                <div className="h-px w-12 md:w-16 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
                            </motion.div>
                        </div>

                        {/* Main Title */}
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1.5, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
                            className="relative"
                        >
                            <h1 className="text-7xl md:text-8xl lg:text-[7.5rem] font-cinzel text-white leading-[0.9] tracking-tight drop-shadow-[0_0_15px_rgba(168,85,247,0.3)]">
                                {t.intro.main_heading_1}
                                <span className="block italic text-transparent bg-clip-text bg-gradient-to-r from-cosmic-accent-violet via-white to-cosmic-accent-fuchsia drop-shadow-[0_0_30px_rgba(192,38,211,0.6)]">
                                    {t.intro.main_heading_2} <span className="text-5xl md:text-6xl align-top opacity-50 font-extralight text-purple-300 transform -rotate-6 inline-block">?</span>
                                </span>
                            </h1>
                            {/* Subtle glow behind title */}
                            <div className="absolute top-1/2 left-0 w-3/4 h-32 bg-purple-500/20 blur-[100px] -z-10 rounded-full animate-pulse-slow" />
                        </motion.div>

                        {/* Bio Text Staggered */}
                        <div className="space-y-6 max-w-xl">
                            {[
                                t.intro.bio_1,
                                t.intro.bio_2,
                                t.intro.bio_3
                            ].map((text, i) => (
                                <motion.p
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 1, delay: 1 + (i * 0.2) }}
                                    className={classNames(
                                        "font-inter text-base md:text-lg leading-relaxed",
                                        i === 0 ? "text-purple-100/90 font-medium" : "text-purple-200/60 font-light"
                                    )}
                                >
                                    {text}
                                </motion.p>
                            ))}
                        </div>

                        {/* Bottom Pills */}
                        <div className="flex flex-wrap gap-3 pt-6">
                            <PillButton text={t.intro.pill_1} delay={1.8} />
                            <PillButton text={t.intro.pill_2} delay={2.0} />
                            <PillButton text={t.intro.pill_3} delay={2.2} />
                        </div>
                    </div>
                    <div className="w-full lg:w-2/5 flex justify-center lg:justify-end perspective-1000 mt-10 lg:mt-0">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8, rotateY: 20 }}
                            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                            className="relative w-[400px] md:w-[340px] h-[580px] rounded-[40px] p-[2px] group"
                        >
                            <div className="absolute inset-0 rounded-[40px] bg-gradient-to-br from-purple-500/60 via-transparent to-amber-500/60 opacity-60 group-hover:opacity-100 transition-opacity duration-700" />

                            <div className="relative w-full h-full bg-[#050510] rounded-[38px] overflow-hidden flex flex-col items-center justify-between py-12 px-6 shadow-2xl">
                                <div className="absolute inset-0 bg-gradient-to-b from-[#1a0f2e] via-[#08081a] to-[#0a0a1f] opacity-95" />
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-15" />

                                <div className="relative z-10 flex flex-col items-center gap-6 mt-6">
                                    <motion.button
                                        className="relative w-28 h-28 flex items-center justify-center"
                                        animate={{ scale: isUnsealed ? 1 : [1, 1.03, 1] }}
                                        transition={{ duration: 4, repeat: Infinity }}
                                    >
                                        <div className={cn("absolute inset-0 bg-gradient-to-br from-purple-500 to-fuchsia-600 blur-3xl opacity-30 rounded-full", isUnsealed && "opacity-10")} />
                                        <div className="relative z-10 p-4 rounded-full border border-purple-500/30 bg-purple-500/10 backdrop-blur-sm">
                                            <Fingerprint size={56} strokeWidth={1} className={cn("text-purple-200 drop-shadow-[0_0_15px_rgba(168,85,247,0.8)]", isUnsealed && "opacity-50")} />
                                        </div>
                                    </motion.button>
                                    <div className="text-center space-y-2">
                                        <h3 className="font-cinzel text-2xl text-white tracking-[0.2em] text-center">
                                            {isUnsealed ? t.intro.card_role : t.intro.card_soul} <br /><span className="text-cosmic-accent-gold/90 font-bold">{isUnsealed ? t.intro.card_insight : t.intro.card_role}</span>
                                        </h3>
                                        <div className="h-px w-8 bg-white/20 mx-auto" />
                                    </div>
                                </div>

                                <motion.div
                                    animate={isUnsealed ? { opacity: 0.5 } : { opacity: [0.6, 1, 0.6] }}
                                    transition={{ duration: 3, repeat: Infinity }}
                                    className="relative z-10 text-center"
                                >
                                    <p className="font-inter text-[9px] uppercase tracking-[0.3em] text-purple-300/60 mb-2">
                                        {isUnsealed ? t.intro.signal_connected : t.intro.signal_incoming}
                                    </p>
                                    <p className="font-playfair italic text-white/90 text-lg">
                                        {isUnsealed ? `"${t.intro.msg_resonating}"` : `"${t.intro.msg_new}"`}
                                    </p>
                                </motion.div>

                                <motion.button
                                    whileHover={{ scale: 1.05, boxShadow: isUnsealed ? "none" : "0 0 30px rgba(192,38,211,0.3)" }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleUnseal}
                                    className={cn(
                                        "relative z-10 w-full py-5 rounded-2xl border border-white/20 bg-white/5 backdrop-blur-md flex items-center justify-center gap-3 text-white font-inter text-xs tracking-[0.25em] uppercase transition-all mb-4",
                                        isUnsealed ? "opacity-60 border-white/10" : "hover:bg-white/10"
                                    )}
                                >
                                    <span>{isUnsealed ? t.intro.btn_read_again : t.intro.btn_unseal}</span>
                                    <ArrowRight size={14} />
                                </motion.button>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section >

            <AnimatePresence>
                {isLetterOpen && (
                    <motion.div
                        className="fixed inset-0 z-[120] bg-[#050510]/80 backdrop-blur-2xl flex items-center justify-center"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsLetterOpen(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.96, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.96, opacity: 0, y: 20 }}
                            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                            className="relative w-full h-full flex items-center justify-center p-6 md:p-0"
                            onClick={e => e.stopPropagation()}
                        >
                            <button
                                onClick={() => setIsLetterOpen(false)}
                                className="absolute top-4 right-4 md:top-10 md:right-10 z-50 p-3 rounded-full bg-black/60 border border-white/10 text-white shadow-2xl transition-all"
                                aria-label="Đóng thư"
                            >
                                <X size={20} />
                            </button>
                            <MysticalLetterCard />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default IntroInnerWorld;
