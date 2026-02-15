import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ChevronDown, Eye, Clock, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import api from '../services/api';
import { parseDate } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

// ─── Floating particles ──────────────────────────────────────────────────────
const Particle = ({ delay }) => {
    const x = Math.random() * 100;
    const size = Math.random() * 2 + 1;
    const duration = Math.random() * 20 + 15;
    return (
        <motion.div
            className="absolute rounded-full bg-purple-300/40 pointer-events-none"
            style={{ left: `${x}%`, bottom: '-10px', width: size, height: size }}
            animate={{ y: [0, -(Math.random() * 400 + 300)], opacity: [0, 0.8, 0] }}
            transition={{ duration, delay, repeat: Infinity, ease: 'easeOut' }}
        />
    );
};

// ─── Runic border SVG ────────────────────────────────────────────────────────
const RunicBorder = ({ active }) => (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 2 }}>
        <defs>
            <linearGradient id="runic-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a855f7" stopOpacity={active ? 0.7 : 0.15} />
                <stop offset="50%" stopColor="#facc15" stopOpacity={active ? 0.5 : 0.08} /> {/* Gold added */}
                <stop offset="100%" stopColor="#a855f7" stopOpacity={active ? 0.7 : 0.15} />
            </linearGradient>
            <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
        </defs>
        <rect
            x="1" y="1"
            width="calc(100% - 2px)" height="calc(100% - 2px)"
            rx="40" ry="40"
            fill="none"
            stroke="url(#runic-grad)"
            strokeWidth={active ? "1.5" : "1"}
            filter="url(#glow)"
            style={{ transition: 'all 0.8s ease' }}
        />
    </svg>
);

// ─── Expanded content overlay ────────────────────────────────────────────────
const ContentExpanded = ({ post, onClose }) => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-10"
        style={{ background: 'rgba(5,5,16,0.96)', backdropFilter: 'blur(24px)' }}
        onClick={onClose}
    >
        <motion.div
            initial={{ scale: 0.88, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.88, y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 24, stiffness: 180 }}
            className="relative max-w-3xl w-full max-h-[85vh] overflow-y-auto rounded-[2.5rem] p-10 md:p-16"
            style={{
                background: 'linear-gradient(135deg, rgba(13,13,22,0.98) 0%, rgba(20,12,35,0.98) 100%)',
                border: '1px solid rgba(168,85,247,0.2)',
                boxShadow: '0 0 120px rgba(168,85,247,0.12), inset 0 0 60px rgba(168,85,247,0.03)',
            }}
            onClick={e => e.stopPropagation()}
        >
            {/* Close */}
            <button
                onClick={onClose}
                className="absolute top-8 right-8 p-3 rounded-2xl text-white/30 hover:text-white hover:bg-white/5 transition-all border border-white/10"
            >
                <X size={20} />
            </button>

            {/* Glow orb */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-purple-600/10 blur-[80px] pointer-events-none" />

            <div className="space-y-8">
                {/* Label */}
                <p className="text-[10px] tracking-[0.5em] uppercase text-purple-400/50 font-light">
                    ✦ {post?.featured_label || 'Featured Memory'}
                </p>

                {/* Title */}
                <h2 className="text-4xl md:text-5xl font-light text-white leading-tight font-fraunces italic">
                    {post?.title || '"There are feelings the universe never let me bury…"'}
                </h2>

                <div className="w-24 h-px bg-gradient-to-r from-purple-500/60 to-transparent" />

                {/* Full content with Markdown */}
                <div className="text-white/60 text-base md:text-lg leading-[1.8] md:leading-[2] font-be font-light">
                    <ReactMarkdown
                        components={{
                            p: ({ children }) => <p className="mb-6 last:mb-0">{children}</p>,
                            strong: ({ children }) => <strong className="text-white font-medium">{children}</strong>,
                            em: ({ children }) => <em className="text-purple-200 not-italic">{children}</em>
                        }}
                    >
                        {post?.caption || `Some memories don't scream — they whisper in the quietest hours of the night.\n\nThey sit in the corners of my mind like unopened letters, sealed with emotions I never had the courage to name. This world inside me was not built from logic, but from echoes of things I never said.\n\nThere are moments I revisit them — not because they bring me joy, but because they remind me that I am capable of feeling something so deeply that it leaves a permanent scar on my soul.\n\nThis is one of those memories.`}
                    </ReactMarkdown>
                </div>

                {post?.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-4">
                        {post.tags.map(tag => (
                            <span key={tag} className="px-4 py-1.5 rounded-full text-[10px] tracking-widest uppercase font-light bg-purple-500/10 border border-purple-500/20 text-purple-300/70">
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    </motion.div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const SoulFeaturedPost = ({ featuredPostId = null, imagePosition = 'center' }) => {
    // State cho phép kéo ảnh (drag to move)
    const [imgOffsetY, setImgOffsetY] = useState(50); // 0 = top, 100 = bottom, 50 = center
    const [dragging, setDragging] = useState(false);
    const imgContainerRef = useRef(null);
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isExpanded, setIsExpanded] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [revealed, setRevealed] = useState(false);
    const cardRef = useRef(null);

    const { t } = useLanguage();

    // Tilt effect
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4, -4]), { stiffness: 120, damping: 20 });
    const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-4, 4]), { stiffness: 120, damping: 20 });

    const handleMouseMove = (e) => {
        const rect = cardRef.current?.getBoundingClientRect();
        if (!rect) return;
        mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
        mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
    };
    const handleMouseLeave = () => { mouseX.set(0); mouseY.set(0); };

    useEffect(() => {
        const fetchFeatured = async () => {
            setLoading(true);
            try {
                const endpoint = featuredPostId ? `/posts/${featuredPostId}` : '/posts/featured';
                const res = await api.get(endpoint);
                if (res.success) setPost(res.data);
            } catch (err) {
                // Fallback to mock if no API
                setPost(null);
            } finally {
                setLoading(false);
            }
        };
        fetchFeatured();

        // Reveal animation delay
        const t = setTimeout(() => setRevealed(true), 300);
        return () => clearTimeout(t);
    }, [featuredPostId]);

    const preview = post?.caption?.slice(0, 280) || `Some memories don't scream — they whisper in the quietest hours of the night. They sit in the corners of my mind like unopened letters, sealed with emotions I never had the courage to name...`;
    const title = post?.title || '"There are feelings the universe never let me bury…"';
    const hasMore = (post?.caption?.length || 400) > 280;

    if (loading) return (
        <section className="relative w-full py-24 flex justify-center items-center">
            <div className="flex flex-col items-center gap-4">
                <div className="w-8 h-8 border border-purple-500/30 border-t-purple-400 rounded-full animate-spin" />
                <span className="text-[9px] tracking-[0.6em] uppercase text-purple-400/30">{t.featured.loading}</span>
            </div>
        </section>
    );

    return (
        <>
            <section className="relative w-full py-20 md:py-32 px-4 md:px-6 flex justify-center items-center overflow-hidden">

                {/* ── Background atmosphere ── */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    {/* Deep gradient */}
                    <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(88,28,135,0.06) 0%, transparent 70%)' }} />
                    {/* Floating particles */}
                    {Array.from({ length: 18 }).map((_, i) => <Particle key={i} delay={i * 1.2} />)}
                    {/* Horizontal fog lines */}
                    {[0.25, 0.5, 0.75].map((y, i) => (
                        <motion.div
                            key={i}
                            className="absolute w-full pointer-events-none"
                            style={{ top: `${y * 100}%`, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(168,85,247,0.05), transparent)' }}
                            animate={{ opacity: [0.3, 0.8, 0.3], scaleX: [0.8, 1.2, 0.8] }}
                            transition={{ duration: 8 + i * 3, repeat: Infinity, delay: i * 2 }}
                        />
                    ))}
                </div>

                <div className="relative max-w-5xl w-full h-[80%]">

                    {/* ── Section eyebrow ── */}
                    <motion.div
                        initial={{ opacity: 0, y: -12 }}
                        animate={revealed ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className="flex items-center justify-center gap-4 mb-10"
                    >
                        <div className="h-px w-12 bg-gradient-to-r from-transparent to-purple-400/30" />
                        <span className="text-[9px] tracking-[0.7em] uppercase text-purple-400/40 font-light text-center" style={{ fontFamily: "'Be Vietnam Pro', sans-serif" }}>
                            {t.featured.eyebrow}
                        </span>
                        <div className="h-px w-12 bg-gradient-to-l from-transparent to-purple-400/30" />
                    </motion.div>

                    {/* ── Main card ── */}
                    <motion.div
                        ref={cardRef}
                        initial={{ opacity: 0, y: 50, scale: 0.96 }}
                        animate={revealed ? { opacity: 1, y: 0, scale: 1 } : {}}
                        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                        style={{ rotateX, rotateY, transformStyle: 'preserve-3d', perspective: 1000 }}
                        onMouseMove={handleMouseMove}
                        onMouseLeave={handleMouseLeave}
                        onHoverStart={() => setIsHovered(true)}
                        onHoverEnd={() => setIsHovered(false)}
                        className="relative cursor-pointer"
                        onClick={() => post && navigate(`/memory/${post.id}`)}
                    >
                        {/* Outer glow pulse */}
                        <motion.div
                            className="absolute -inset-1 rounded-[42px] pointer-events-none"
                            style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(168,85,247,0.15), transparent 70%)' }}
                            animate={{ opacity: [0.4, 0.9, 0.4], scale: [0.98, 1.02, 0.98] }}
                            transition={{ duration: 5, repeat: Infinity }}
                        />

                        {/* Soul orb — top center */}
                        <motion.div
                            className="absolute -top-8 left-1/2 -translate-x-1/2 w-16 h-16 pointer-events-none"
                            animate={{ y: [0, -6, 0], opacity: [0.6, 1, 0.6] }}
                            transition={{ duration: 4, repeat: Infinity }}
                        >
                            <div className="w-full h-full rounded-full bg-gradient-to-br from-purple-400/30 to-indigo-500/20 blur-[12px]" />
                            <Sparkles size={20} className="absolute inset-0 m-auto text-purple-300/60" />
                        </motion.div>

                        {/* Card body */}
                        <div
                            className="relative rounded-[40px] overflow-hidden flex flex-col h-[80vh]"
                            style={{
                                background: 'linear-gradient(145deg, rgba(13,13,22,0.92) 0%, rgba(18,10,30,0.95) 50%, rgba(12,8,24,0.92) 100%)',
                                border: '1px solid rgba(168,85,247,0.15)',
                                boxShadow: isHovered
                                    ? '0 30px 80px rgba(0,0,0,0.6), 0 0 80px rgba(168,85,247,0.15), inset 0 0 40px rgba(168,85,247,0.04)'
                                    : '0 20px 60px rgba(0,0,0,0.5), inset 0 0 20px rgba(168,85,247,0.02)',
                                transition: 'box-shadow 0.8s ease',
                            }}
                        >
                            {/* SVG runic border overlay */}
                            <RunicBorder active={isHovered} />

                            {/* Media banner — if post has image */}
                            {post?.media_preview?.type === 'image' && (
                                <div
                                    className="relative flex-[6] min-h-0 overflow-hidden rounded-t-[2.5rem] group"
                                    ref={imgContainerRef}
                                    style={{ cursor: dragging ? 'grabbing' : 'grab' }}
                                    onMouseDown={e => {
                                        setDragging(true);
                                        e.preventDefault();
                                    }}
                                    onMouseUp={() => setDragging(false)}
                                    onMouseLeave={() => setDragging(false)}
                                    onMouseMove={e => {
                                        if (!dragging) return;
                                        const rect = imgContainerRef.current?.getBoundingClientRect();
                                        if (!rect) return;
                                        const y = e.clientY - rect.top;
                                        // Clamp offsetY từ 0 đến 100
                                        let percent = (y / rect.height) * 100;
                                        percent = Math.max(0, Math.min(100, percent));
                                        setImgOffsetY(percent);
                                    }}
                                >
                                    <img
                                        src={post.media_preview.thumbnail_url || post.media_preview.url}
                                        alt={title}
                                        className="w-full h-full object-cover select-none"
                                        style={{
                                            filter: 'brightness(0.55) saturate(0.7)',
                                            objectPosition: `center ${imgOffsetY}%`,
                                            userSelect: 'none',
                                            pointerEvents: 'none',
                                        }}
                                        loading="lazy"
                                        draggable={false}
                                    />
                                    {/* Hướng dẫn kéo */}
                                    {!dragging && (
                                        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-white/40 bg-black/30 px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity select-none pointer-events-none">
                                            {t.featured.drag_tip}
                                        </div>
                                    )}
                                    <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(13,13,22,0.1), rgba(13,13,22,0.95))' }} />
                                    {/* Scanline texture */}
                                    <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)' }} />
                                </div>
                            )}

                            {/* Text content */}
                            <div className="relative flex-[4] min-h-0 p-8 md:p-12 space-y-6 overflow-y-auto" style={{ transform: 'translateZ(20px)' }}>

                                {/* Mood badge */}
                                {post?.mood && (
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">{post.mood.icon}</span>
                                        <span className="text-[9px] tracking-[0.5em] uppercase text-purple-300/40" style={{ fontFamily: "'Be Vietnam Pro', sans-serif" }}>
                                            {post.mood.name}
                                        </span>
                                        <div className="h-px flex-1 bg-gradient-to-r from-purple-500/15 to-transparent" />
                                        <span className="text-[9px] font-mono text-white/20 flex items-center gap-1.5">
                                            <Clock size={10} />
                                            {post?.created_at
                                                ? parseDate(post.created_at).toLocaleDateString('vi-VN', { year: 'numeric', month: 'long', day: 'numeric' })
                                                : 'A forgotten night'}
                                        </span>
                                    </div>
                                )}

                                {/* Title */}
                                <h2
                                    className="text-2xl md:text-2xl font-light text-white leading-tight font-fraunces italic"
                                    style={{ textShadow: isHovered ? '0 0 40px rgba(168,85,247,0.3)' : 'none', transition: 'text-shadow 0.6s ease' }}
                                >
                                    {title}
                                </h2>

                                {/* Divider */}
                                <motion.div
                                    className="h-px bg-gradient-to-r from-purple-500/40 via-indigo-400/20 to-transparent"
                                    animate={isHovered ? { scaleX: [1, 1.05, 1] } : {}}
                                    transition={{ duration: 2, repeat: Infinity }}
                                    style={{ transformOrigin: 'left' }}
                                />

                                {/* Preview text */}
                                <div className="text-white/50 text-base md:text-lg leading-[1.7] md:leading-[1.9] font-light font-be line-clamp-4 md:line-clamp-none text-sm">
                                    <ReactMarkdown
                                        components={{
                                            p: ({ children }) => <span className="mr-1">{children}</span>
                                        }}
                                    >
                                        {preview}
                                    </ReactMarkdown>
                                    {hasMore && <span className="text-white/20">…</span>}
                                </div>

                                {/* Actions row */}
                                <div className="flex items-center justify-between pt-2">

                                    {/* Read more sealed button */}
                                    {hasMore && (
                                        <button
                                            onClick={e => { e.stopPropagation(); setIsExpanded(true); }}
                                            className="group/btn relative flex items-center gap-3"
                                        >
                                            <motion.span
                                                className="flex items-center gap-2 text-[10px] tracking-[0.5em] uppercase font-light text-purple-300/60 hover:text-purple-200 transition-colors duration-500"
                                                style={{ fontFamily: "'Be Vietnam Pro', sans-serif" }}
                                                whileHover={{ x: 2 }}
                                            >
                                                <span className="text-base">✦</span>
                                                {t.featured.unseal}
                                            </motion.span>
                                            {/* underline reveal */}
                                            <span className="absolute -bottom-1 left-0 h-px w-0 bg-gradient-to-r from-purple-400/60 to-transparent group-hover/btn:w-full transition-all duration-700" />
                                        </button>
                                    )}

                                    {/* Enter memory button */}
                                    <motion.button
                                        onClick={e => { e.stopPropagation(); post && navigate(`/memory/${post.id}`); }}
                                        whileHover={{ x: 4 }}
                                        className="flex items-center gap-2.5 text-[10px] tracking-[0.4em] uppercase font-light text-white/20 hover:text-white/50 transition-all duration-500"
                                        style={{ fontFamily: "'Be Vietnam Pro', sans-serif", marginLeft: 'auto' }}
                                    >
                                        <Eye size={14} />
                                        {t.featured.step_inside}
                                    </motion.button>
                                </div>

                                {/* Tags */}
                                {post?.tags?.length > 0 && (
                                    <div className="flex flex-wrap gap-2 pt-2">
                                        {post.tags.slice(0, 5).map(tag => (
                                            <span key={tag} className="px-4 py-1.5 rounded-full text-[8px] tracking-widest uppercase bg-white/3 border border-white/8 text-white/25"
                                                style={{ fontFamily: "'Be Vietnam Pro', sans-serif" }}>
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Bottom breathing bar */}
                            <div className="relative h-1 overflow-hidden">
                                <motion.div
                                    className="absolute inset-0"
                                    style={{ background: 'linear-gradient(90deg, transparent, rgba(168,85,247,0.4), rgba(99,102,241,0.4), transparent)' }}
                                    animate={{ x: ['-100%', '100%'] }}
                                    transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                                />
                            </div>
                        </div>
                    </motion.div>

                    {/* ── Scroll cue ── */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={revealed ? { opacity: 1 } : {}}
                        transition={{ delay: 1.5 }}
                        className="flex justify-center mt-12"
                    >
                        <motion.div
                            animate={{ y: [0, 6, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="flex flex-col items-center gap-2 text-white/15"
                        >
                            <span className="text-[8px] tracking-[0.5em] uppercase" style={{ fontFamily: "'Be Vietnam Pro', sans-serif" }}>{t.featured.explore_all}</span>
                            <ChevronDown size={14} />
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* ── Expanded overlay ── */}
            <AnimatePresence>
                {isExpanded && <ContentExpanded post={post} onClose={() => setIsExpanded(false)} />}
            </AnimatePresence>
        </>
    );
};

export default SoulFeaturedPost;