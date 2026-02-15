import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Flame } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';
// ============================================================
// ETHEREAL LETTER — Bức thư từ cõi mơ
// Thay thế hoàn toàn component EtherealLetter cũ
// ============================================================

// Wax seal SVG
const WaxSeal = ({ onClick, isOpen }) => {
    const { t } = useLanguage();
    return (
        <motion.button
            onClick={onClick}
            className="relative z-30 group focus:outline-none"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
        >
            <svg width="80" height="80" viewBox="0 0 80 80">
                {/* Outer drip ring */}
                <circle cx="40" cy="40" r="36" fill="#4c1d95" opacity="0.5" />
                {/* Drip blobs */}
                {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
                    const rad = (angle * Math.PI) / 180;
                    const x = 40 + 34 * Math.cos(rad);
                    const y = 40 + 34 * Math.sin(rad);
                    return <circle key={i} cx={x} cy={y} r={4 + Math.sin(i) * 2} fill="#6d28d9" opacity="0.7" />;
                })}
                {/* Main seal body */}
                <circle cx="40" cy="40" r="28" fill="url(#sealGrad)" />
                {/* Inner ring */}
                <circle cx="40" cy="40" r="22" fill="none" stroke="#c4b5fd" strokeWidth="0.8" opacity="0.5" />
                {/* Center emboss star */}
                <path
                    d="M40 22 L42.5 35 L55 35 L45 43 L48 56 L40 49 L32 56 L35 43 L25 35 L37.5 35 Z"
                    fill="#ddd6fe"
                    opacity="0.9"
                />
                <defs>
                    <radialGradient id="sealGrad" cx="35%" cy="35%">
                        <stop offset="0%" stopColor="#7c3aed" />
                        <stop offset="60%" stopColor="#4c1d95" />
                        <stop offset="100%" stopColor="#2e1065" />
                    </radialGradient>
                </defs>
            </svg>

            {/* Crack effect when sealed */}
            {!isOpen && (
                <motion.div
                    className="absolute inset-0 rounded-full"
                    initial={false}
                    animate={{ opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity }}
                >
                    <svg width="80" height="80" viewBox="0 0 80 80" className="absolute inset-0">
                        <path d="M40 28 L43 36 L38 40" stroke="#e9d5ff" strokeWidth="0.6" fill="none" opacity="0.4" />
                        <path d="M44 38 L48 42 L45 47" stroke="#e9d5ff" strokeWidth="0.4" fill="none" opacity="0.3" />
                    </svg>
                </motion.div>
            )}

            {/* Flame glow below seal */}
            <motion.div
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-4 bg-purple-600/40 rounded-full blur-md"
                animate={{ scaleX: [1, 1.3, 1], opacity: [0.4, 0.7, 0.4] }}
                transition={{ duration: 2, repeat: Infinity }}
            />

            {/* Tooltip */}
            <motion.div
                className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] tracking-[0.2em] text-purple-300/60 uppercase font-light pointer-events-none"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
            >
                {isOpen ? '' : t.letter.open}
            </motion.div>
        </motion.button>
    );
};

// Parchment texture overlay
const PaperTexture = () => (
    <div
        className="absolute inset-0 rounded-[18px] pointer-events-none mix-blend-multiply opacity-40"
        style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='320'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.35'/%3E%3C/svg%3E")`,
        }}
    />
);

// Envelope flap
const EnvelopeFlap = ({ isOpening, onFlapDone }) => (
    <motion.div
        className="absolute isolate top-0 left-0 w-full origin-top z-20"
        style={{ height: '50%', perspective: '600px' }}
        initial={false}
        animate={isOpening ? { rotateX: -180, opacity: 0.7 } : { rotateX: 0, opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        onAnimationComplete={() => {
            if (isOpening && onFlapDone) {
                onFlapDone();
                console.log('Flap animation complete: phase -> flap_done');
            }
        }}
    >
        {/* Flap shape */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 380 120" preserveAspectRatio="none">
            <path
                d="M0 0 L190 110 L380 0 Z"
                fill="url(#flapGrad)"
            />
            {/* Fold line shadow */}
            <line x1="0" y1="0" x2="380" y2="0" stroke="#6d28d9" strokeWidth="1.5" opacity="0.3" />
            <defs>
                <linearGradient id="flapGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#1e1b4b" />
                    <stop offset="100%" stopColor="#2e1065" />
                </linearGradient>
            </defs>
        </svg>
    </motion.div>
);

// The actual letter paper sliding out
const LetterPaper = ({ show, message, isFullscreen, isMobile }) => (
    <AnimatePresence>
        {show && (
            <motion.div
                initial={{ y: 60, opacity: 0 }}
                animate={{ y: -30, opacity: 1 }}
                exit={{ y: 60, opacity: 0 }}
                transition={{ delay: 0.6, duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
                className={isFullscreen ? "absolute -top-6 left-6 right-6 z-30 pointer-events-none" : "absolute -top-2 left-4 right-4 z-30 pointer-events-none"}
            >
                {/* Paper */}
                <div className="relative rounded-[18px] overflow-hidden shadow-2xl"
                    style={{
                        background: 'linear-gradient(165deg, #f6efe4 0%, #efe3d1 45%, #e4d4b8 100%)',
                        boxShadow: 'inset 0 0 40px rgba(120, 72, 28, 0.12)',
                        minHeight: isFullscreen ? '260px' : '160px',
                        WebkitMaskImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270%200%20600%20360%27 preserveAspectRatio=%27none%27%3E%3Cpath fill=%27white%27 d=%27M10%2020%20L40%208%20L80%2018%20L120%2010%20L170%2016%20L220%208%20L270%2018%20L320%2010%20L370%2016%20L420%208%20L470%2018%20L520%2010%20L580%2020%20L592%2060%20L586%20110%20L594%20160%20L586%20210%20L592%20260%20L580%20340%20L540%20352%20L500%20344%20L460%20352%20L420%20344%20L380%20352%20L340%20344%20L300%20352%20L260%20344%20L220%20352%20L180%20344%20L140%20352%20L100%20344%20L60%20352%20L20%20340%20L8%20300%20L14%20250%20L6%20200%20L14%20150%20L6%20100%20L14%2060%20Z%27/%3E%3C/svg%3E")',
                        maskImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270%200%20600%20360%27 preserveAspectRatio=%27none%27%3E%3Cpath fill=%27white%27 d=%27M10%2020%20L40%208%20L80%2018%20L120%2010%20L170%2016%20L220%208%20L270%2018%20L320%2010%20L370%2016%20L420%208%20L470%2018%20L520%2010%20L580%2020%20L592%2060%20L586%20110%20L594%20160%20L586%20210%20L592%20260%20L580%20340%20L540%20352%20L500%20344%20L460%20352%20L420%20344%20L380%20352%20L340%20344%20L300%20352%20L260%20344%20L220%20352%20L180%20344%20L140%20352%20L100%20344%20L60%20352%20L20%20340%20L8%20300%20L14%20250%20L6%20200%20L14%20150%20L6%20100%20L14%2060%20Z%27/%3E%3C/svg%3E")',
                        WebkitMaskSize: '100% 100%',
                        maskSize: '100% 100%'
                    }}
                >
                    {!isMobile && <PaperTexture />}
                    <div
                        className="absolute inset-0 rounded-[18px] pointer-events-none"
                        style={{
                            backgroundImage:
                                'radial-gradient(circle at 12% 8%, rgba(120,72,28,0.18), transparent 40%),' +
                                'radial-gradient(circle at 88% 12%, rgba(120,72,28,0.12), transparent 45%),' +
                                'radial-gradient(circle at 8% 85%, rgba(120,72,28,0.16), transparent 45%),' +
                                'radial-gradient(circle at 90% 88%, rgba(120,72,28,0.2), transparent 50%)'
                        }}
                    />
                    <div
                        className="absolute inset-0 rounded-[18px] pointer-events-none opacity-40"
                        style={{
                            backgroundImage:
                                'radial-gradient(ellipse at center, rgba(255,255,255,0.15), transparent 60%),' +
                                'linear-gradient(90deg, rgba(120,72,28,0.08), transparent 18%, transparent 82%, rgba(120,72,28,0.08))'
                        }}
                    />

                    {/* Letter content */}
                    <div className={isFullscreen ? "relative z-10 px-12 py-10 pl-16" : "relative z-10 px-8 py-6 pl-14"}>
                        <div className={isFullscreen
                            ? "text-xs tracking-[0.35em] uppercase text-purple-900/30 mb-4 font-be font-light"
                            : "text-[10px] tracking-[0.3em] uppercase text-purple-900/30 mb-3 font-be font-light"
                        }>
                            {t.letter.resonance}
                        </div>
                        <p className={isFullscreen
                            ? "text-lg text-gray-700/90 font-be font-light leading-relaxed italic whitespace-pre-line"
                            : "text-sm text-gray-700/90 font-be font-light leading-relaxed italic whitespace-pre-line"
                        }>
                            "{message?.content}"
                        </p>
                        {message?.author && (
                            <div className={isFullscreen ? "text-right mt-6" : "text-right mt-4"}>
                                <span className={isFullscreen
                                    ? "text-sm text-gray-500/70 tracking-widest font-be"
                                    : "text-[11px] text-gray-500/70 tracking-widest font-be"
                                }>
                                    — {message.author}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Bottom fold crease */}
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-t from-gray-300/20 to-transparent" />
                </div>
            </motion.div>
        )}
    </AnimatePresence>
);

// Seal break particles
const SealBreakParticles = ({ show }) => (
    <AnimatePresence>
        {show && Array.from({ length: 10 }).map((_, i) => {
            const angle = (i / 10) * 360;
            const dist = 40 + Math.random() * 30;
            const rad = (angle * Math.PI) / 180;
            return (
                <motion.div
                    key={i}
                    className="absolute z-[120] top-1/2 left-1/2 w-2 h-2 rounded-full bg-purple-400"
                    style={{ originX: '50%', originY: '50%' }}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                    animate={{
                        x: Math.cos(rad) * dist,
                        y: Math.sin(rad) * dist,
                        opacity: 0,
                        scale: 0,
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: 'easeOut', delay: i * 0.02 }}
                />
            );
        })}
    </AnimatePresence>
);

// ============================================================
// MAIN EXPORT
// ============================================================
const EtherealLetter = ({ message: propMessage, autoOpen = false, onRequestClose, containerClassName = '', variant = 'default', isMobile = false }) => {
    const [phase, setPhase] = useState('idle');
    // idle → cracking → opening → flap_done → reading → closed
    const [message, setMessage] = useState(propMessage || null);
    const [loading, setLoading] = useState(!propMessage);
    useEffect(() => {
        if (!propMessage) {
            const fetchMessage = async () => {
                try {
                    const res = await api.get('/messages/random');
                    if (res.success && res.data) {
                        setMessage(res.data);
                    }
                } catch (err) {
                    console.error("Failed to fetch ethereal message:", err);
                } finally {
                    setLoading(false);
                }
            };
            fetchMessage();
        }

    }, [propMessage]);

    const handleOpen = () => {
        if (phase !== 'idle') return;
        setPhase('cracking');
        setTimeout(() => {
            setPhase('opening');
            // Fallback: force phase to 'flap_done' after 1.8s if not already set
            setTimeout(() => {
                setPhase(prev => {
                    if (prev === 'opening') {
                        console.log('Fallback: phase -> flap_done');
                        return 'flap_done';
                    }
                    return prev;
                });
            }, 1800);
        }, 400);
    };

    const handleClose = () => {
        setPhase('idle');
        if (onRequestClose) onRequestClose();
    };

    useEffect(() => {
        if (autoOpen && !loading && phase === 'idle') {
            handleOpen();
        }
    }, [autoOpen, loading, phase]);

    if (loading || !message) return null;

    const isOpen = ['opening', 'flap_done', 'reading'].includes(phase);
    const isFullscreen = variant === 'fullscreen';
    const rootClassName = isFullscreen
        ? 'w-full h-full flex items-center justify-center p-6 sm:p-10'
        : 'w-full max-w-sm mx-auto mt-10 mb-6 px-4';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 2.2, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className={`${rootClassName} ${containerClassName}`}
        >
            {/* Outer glow when sealed - Disabled on mobile */}
            <AnimatePresence>
                {phase === 'idle' && !isMobile && (
                    <motion.div
                        className="absolute inset-0 mx-4 rounded-3xl pointer-events-none"
                        animate={{ boxShadow: ['0 0 0px rgba(139,92,246,0)', '0 0 40px rgba(139,92,246,0.2)', '0 0 0px rgba(139,92,246,0)'] }}
                        transition={{ duration: 4, repeat: Infinity }}
                    />
                )}
            </AnimatePresence>

            {/* Letter paper sliding out */}
            <div className={isFullscreen ? "relative w-full max-w-[900px]" : "relative"}>
                <LetterPaper show={isOpen} message={message} isFullscreen={isFullscreen} isMobile={isMobile} />

                {/* Envelope body */}
                <motion.div
                    className="relative rounded-2xl overflow-hidden cursor-pointer select-none"
                    style={{
                        background: 'linear-gradient(145deg, #1e1b4b 0%, #2e1065 50%, #1a103a 100%)',
                        boxShadow: isMobile ? 'none' : (isOpen
                            ? '0 30px 80px -10px rgba(109,40,217,0.5)'
                            : '0 20px 60px -10px rgba(109,40,217,0.3)'),
                        minHeight: isFullscreen ? 360 : 180,
                    }}
                    animate={{
                        y: isOpen ? 20 : 0,
                        scale: isOpen ? 1.02 : 1,
                    }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    onClick={!isOpen ? handleOpen : undefined}
                >
                    {/* WaxSeal button absolutely at top center, above flap */}

                    {/* WaxSeal button: center at flap edge, overlap flap */}
                    {!isOpen && (
                        <div
                            className="absolute left-1/2 z-30 -translate-x-1/2 pointer-events-none"
                            style={{ top: 40 }}
                        >
                            <SealBreakParticles show={phase === 'cracking'} />
                            <div style={{ pointerEvents: 'auto' }}>
                                <WaxSeal onClick={handleOpen} isOpen={false} />
                            </div>
                        </div>
                    )}

                    {/* Flap */}
                    <EnvelopeFlap
                        isOpening={phase === 'opening'}
                        onFlapDone={() => setPhase('flap_done')}
                    />

                    {/* Envelope base pattern — diagonal lines */}
                    <svg className="absolute inset-0 w-full h-full opacity-5 pointer-events-none" preserveAspectRatio="none">
                        {Array.from({ length: 20 }).map((_, i) => (
                            <line key={i} x1={i * 30 - 100} y1="0" x2={i * 30} y2="200"
                                stroke="white" strokeWidth="1" />
                        ))}
                    </svg>

                    {/* Side triangles of envelope */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 380 180" preserveAspectRatio="none">
                        {/* Left triangle */}
                        <path d="M0 0 L0 180 L190 90 Z" fill="rgba(99,60,220,0.15)" />
                        {/* Right triangle */}
                        <path d="M380 0 L380 180 L190 90 Z" fill="rgba(99,60,220,0.1)" />
                        {/* Bottom triangle */}
                        <path d="M0 180 L380 180 L190 90 Z" fill="rgba(109,40,217,0.2)" />
                        {/* Center crease lines */}
                        <line x1="0" y1="180" x2="190" y2="90" stroke="#6d28d9" strokeWidth="0.8" opacity="0.3" />
                        <line x1="380" y1="180" x2="190" y2="90" stroke="#6d28d9" strokeWidth="0.8" opacity="0.3" />
                    </svg>

                    {/* Center content: close button when open */}
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 1.2, type: 'spring' }}
                            className="flex flex-col items-center gap-3 pb-2 pt-10"
                        >
                            {/* Sparkle when open */}
                            <Sparkles size={22} className="text-purple-300/60 animate-pulse" />
                            <p className="text-[10px] tracking-[0.3em] uppercase text-purple-300/40 font-light">
                                {t.letter.opening}
                            </p>
                            {/* Close button appears after delay */}
                            <AnimatePresence>
                                {phase === 'flap_done' && (
                                    <motion.button
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ delay: 0.5 }}
                                        onClick={handleClose}
                                        className="mt-2 p-2 rounded-full border border-purple-400/30 text-purple-300/50 hover:text-purple-200/80 hover:border-purple-400/60 transition-all"
                                    >
                                        <X size={14} />
                                    </motion.button>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    )}

                    {/* Postmark stamp decoration */}
                    <div className="absolute top-4 right-4 opacity-20 pointer-events-none">
                        <div className="w-10 h-10 border border-purple-300 rounded-sm flex items-center justify-center rotate-12">
                            <div className="text-[7px] text-purple-200 text-center leading-tight tracking-wide uppercase font-light">
                                Inner<br />World
                            </div>
                        </div>
                    </div>

                    {/* Bottom stamp lines */}
                    <div className="absolute bottom-4 left-5 flex flex-col gap-1 opacity-15 pointer-events-none">
                        {[40, 28, 34].map((w, i) => (
                            <div key={i} className="h-px rounded-full bg-purple-300" style={{ width: w }} />
                        ))}
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
};

export default EtherealLetter;


// ============================================================
// DEMO WRAPPER — chạy độc lập để xem preview
// ============================================================
export const EtherealLetterDemo = () => (
    <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center">
        <EtherealLetter />
    </div>
);