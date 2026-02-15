import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useInView } from 'framer-motion';
import {
    ArrowLeft, Headphones, Type, Clock, Sparkles, Trash2,
    Shield, Share2, Compass, Moon, Sun, Star, Eye,
    Hand, Move, Volume2, Globe, Command
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import SingleMemoryHeroAndVisuals from './SingleMemoryHeroAndVisuals';
import { parseDate } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

// ─── Symbols & Sacred Elements ──────────────────────────────
const RuneDivider = ({ className }) => (
    <div className={cn("flex items-center justify-center gap-8 py-16 opacity-30 select-none", className)}>
        <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: 100 }}
            className="h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent"
        />
        <span className="text-2xl font-cinzel tracking-[1em] text-purple-400">ᛰ</span>
        <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: 100 }}
            className="h-px bg-gradient-to-l from-transparent via-purple-500 to-transparent"
        />
    </div>
);

// ─── Sub-Components ────────────────────────────────────────


const CrystalOrb = ({ insight }) => {
    // Component removed in favor of SingleMemoryHeroAndVisuals
    return null;
};

const MEMORY_TEXTS = {
    vi: {
        locked: "Ký ức này không thể mở khóa...",
        return_universe: "Quay lại vũ trụ",
        return_galaxy: "Quay về dải ngân hà",
        reading_protocol: "Giao thức đọc",
        font_size: "Kích thước chữ",
        line_density: "Mật độ dòng",
        vibration_gap: "Khoảng cách rung động",
        atmosphere: "Bầu không khí",
        resonating: "Đang cộng hưởng",
        silent_void: "Hư vô tĩnh lặng",
        toggle_hint: "Nhấn 'M' để bật/tắt",
        unsealed_msg: "Ký ức này đã được mở khóa vào hôm nay.",
        send_gratitude: "GỬI LỜI CẢM ƠN LÊN SAO",
        find_similar: "TÌM KÝ ỨC TƯƠNG TỰ",
        unsealing: "ĐANG MỞ KHÓA",
        accessing: "ĐANG TRUY CẬP KÝ ỨC..."
    },
    en: {
        locked: "This memory cannot be unlocked...",
        return_universe: "Return to Universe",
        return_galaxy: "Return to Galaxy",
        reading_protocol: "Reading Protocol",
        font_size: "Font Size",
        line_density: "Line Density",
        vibration_gap: "Vibration Gap",
        atmosphere: "Atmosphere",
        resonating: "Resonating",
        silent_void: "Silent Void",
        toggle_hint: "Press 'M' to toggle",
        unsealed_msg: "This memory was unsealed today.",
        send_gratitude: "SEND GRATITUDE TO STARS",
        find_similar: "FIND SIMILAR MEMORIES",
        unsealing: "UNSEALING",
        accessing: "ACCESSING DEEP SPACE MEMORY"
    }
};

// ═══════════════════════════════════════════════════════════
// ██ SINGLE MEMORY PAGE (ULTIMATE) ████████████████████████
// ═══════════════════════════════════════════════════════════
export default function SingleMemoryPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isCreator } = useAuth();
    const { language } = useLanguage();
    const t = MEMORY_TEXTS[language] || MEMORY_TEXTS['en'];

    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSealed, setIsSealed] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPriority, setIsPriority] = useState(false);
    const audioRef = useRef(null);

    const { scrollYProgress } = useScroll();
    const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 30 });

    // ─── Reader Settings ──────────────────────────────
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [readerSettings, setReaderSettings] = useState({
        fontSize: 18,       // in px
        lineHeight: 1.5,    // multiplier
        letterSpacing: 0.05, // in em
        bgTheme: 'default'   // 'default', 'deep', 'vintage', 'void'
    });

    const themes = {
        default: { bg: 'bg-[#fdfbf7]/[0.03]', text: 'text-white/80', border: 'border-white/10' },
        deep: { bg: 'bg-[#1a1a2e]/60', text: 'text-blue-100/90', border: 'border-blue-500/20' },
        vintage: { bg: 'bg-[#2c1810]/40', text: 'text-orange-100/80', border: 'border-orange-500/20' },
        void: { bg: 'bg-black/80', text: 'text-white/60', border: 'border-white/5' }
    };

    const currentTheme = themes[readerSettings.bgTheme] || themes.default;

    useEffect(() => {
        const loadPost = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/posts/${id}`);
                if (res.success) {
                    setPost(res.data);

                    // Check if priority
                    const featuredRes = await api.get('/posts/featured');
                    if (featuredRes.success && featuredRes.data?.id === res.data.id) {
                        setIsPriority(true);
                    }

                    // Check if this memory was already unsealed in this session
                    const alreadyUnsealed = sessionStorage.getItem(`memory_unsealed_${id}`);
                    if (alreadyUnsealed) {
                        setIsSealed(false);
                    } else {
                        // Ritual entry delay for the first time
                        setTimeout(() => {
                            setIsSealed(false);
                            sessionStorage.setItem(`memory_unsealed_${id}`, 'true');
                        }, 1200);
                    }
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadPost();
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [id]);

    // Handle Music Toggle
    const toggleMusic = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play().catch(e => console.log("Autoplay blocked:", e));
        }
        setIsPlaying(!isPlaying);
    };

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyPress = (e) => {
            if (e.key.toLowerCase() === 'm') toggleMusic();
        };
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [isPlaying]);

    const formattedDate = useMemo(() => {
        if (!post) return '';
        const d = parseDate(post.created_at);
        const day = d.getDate();
        const cycle = ['SCORPIO', 'LYRA', 'CYGNUS', 'ORION', 'DRACO'][day % 5];

        if (language === 'vi') {
            return `NGÀY ${day} THÁNG ${d.getMonth() + 1} NĂM ${d.getFullYear()} — THEO CHU KỲ SAO ${cycle}`;
        }
        return `DAY ${day} MONTH ${d.getMonth() + 1} YEAR ${d.getFullYear()} — STAR CYCLE ${cycle}`;
    }, [post, language]);

    if (loading) return (
        <div className="fixed inset-0 bg-[#0a001f] flex items-center justify-center">
            <motion.div
                animate={{ rotate: 360, scale: [1, 1.1, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-20 h-20 border-t-2 border-fuchsia-500 rounded-full blur-[1px]"
            />
        </div>
    );

    if (!post) return (
        <div className="min-h-screen bg-[#0a001f] flex flex-col items-center justify-center text-white/40 font-garamond">
            <Compass size={60} className="mb-8 opacity-20 animate-spin-slow" />
            <p className="text-2xl italic tracking-[0.2em]">{t.locked}</p>
            <button onClick={() => navigate('/inner-world')} className="mt-10 px-8 py-4 border border-white/10 rounded-full text-xs tracking-widest hover:bg-white/5 transition-all uppercase">
                {t.return_universe}
            </button>
        </div>
    );

    return (
        <div className="relative min-h-screen bg-[#030308] overflow-x-hidden selection:bg-fuchsia-900/30 selection:text-fuchsia-200">
            <SingleMemoryHeroAndVisuals
                featuredImageSrc={post.media?.find(m => m.type === 'image')?.url || 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564'}
                insightText={post.caption?.substring(0, 180)}
                title={post.title}
                date={formattedDate}
                mood={{
                    icon: post.mood?.icon,
                    label: (language === 'vi' && post.mood?.name_vi) ? post.mood.name_vi : post.mood?.name
                }}
            />

            {/* ── Header Protocol ──────────────────────────── */}
            <motion.header
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                className="fixed top-0 inset-x-0 h-28 z-[60] px-8 md:px-16 flex items-center justify-between pointer-events-none"
            >
                <div className="flex items-center gap-6 pointer-events-auto">
                    <button
                        onClick={() => navigate('/inner-world')}
                        className="group flex items-center gap-4 py-3 pr-6 rounded-full hover:bg-white/5 transition-all duration-700"
                    >
                        <div className="w-10 h-10 rounded-full bg-purple-600/10 border border-purple-500/20 flex items-center justify-center flex-shrink-0 shadow-cosmic-glow">
                            <Star size={16} className="text-purple-300 group-hover:rotate-90 transition-transform duration-1000" />
                        </div>
                        <span className="text-[10px] font-space-grotesk tracking-[0.3em] text-white/40 group-hover:text-purple-200 transition-colors uppercase hidden xs:block">{t.return_galaxy}</span>
                    </button>
                </div>

                <div className="hidden lg:block">
                    <motion.div
                        animate={{ opacity: [0.3, 0.6, 0.3] }}
                        transition={{ duration: 4, repeat: Infinity }}
                        className="text-[10px] font-space-grotesk tracking-[0.6em] text-[#a78bfa] font-bold shadow-sm"
                    >
                        {formattedDate}
                    </motion.div>
                </div>

                <div className="flex items-center gap-8 pointer-events-auto">


                    {isCreator && (
                        <>
                            <button
                                onClick={async () => {
                                    try {
                                        const res = await api.put(`/posts/${id}/featured`);
                                        if (res.success) {
                                            setIsPriority(true);
                                            alert("Memory set as current priority.");
                                        }
                                    } catch (e) { console.error(e); }
                                }}
                                className={cn(
                                    "text-purple-900/40 hover:text-purple-400 transition-colors flex items-center gap-2",
                                    isPriority && "text-yellow-500/80 hover:text-yellow-400"
                                )}
                                title="Set as Priority Memory"
                            >
                                <Globe size={18} className={cn(isPriority && "animate-pulse")} />
                                {isPriority && <span className="text-[10px] tracking-widest hidden md:block">PRIORITY</span>}
                            </button>

                            <button
                                onClick={() => { if (confirm("Xóa mảnh ký ức này?")) api.delete(`/posts/${id}`).then(() => navigate('/inner-world')) }}
                                className="text-red-900/40 hover:text-red-500 transition-colors"
                            >
                                <Trash2 size={18} />
                            </button>
                        </>
                    )}
                </div>
            </motion.header>

            {/* Background Music Engine */}
            {post.theme?.music_url && (
                <audio
                    ref={audioRef}
                    src={post.theme.music_url}
                    loop
                />
            )}

            {/* Reading Status Bar */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-fuchsia-500 to-transparent z-[70] origin-left"
                style={{ scaleX: progress }}
            />

            {/* ── Reader Settings Panel ─────────────────── */}
            <div className="fixed left-8 bottom-8 z-[80] flex flex-col items-start gap-4 pointer-events-none">
                <AnimatePresence>
                    {isSettingsOpen && (
                        <motion.div
                            initial={{ opacity: 0, x: -20, scale: 0.95 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: -20, scale: 0.95 }}
                            className="p-8 rounded-[2rem] bg-black/60 backdrop-blur-3xl border border-white/10 shadow-2xl pointer-events-auto space-y-8 min-w-[300px]"
                        >
                            <h3 className="font-cinzel text-xs tracking-[0.3em] text-purple-300 uppercase mb-4">{t.reading_protocol}</h3>

                            {/* Font Size */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center text-[10px] text-white/40 uppercase tracking-widest">
                                    <span>{t.font_size}</span>
                                    <span className="text-purple-300">{readerSettings.fontSize}px</span>
                                </div>
                                <input
                                    type="range" min="16" max="32" step="1"
                                    value={readerSettings.fontSize}
                                    onChange={(e) => setReaderSettings(prev => ({ ...prev, fontSize: parseInt(e.target.value) }))}
                                    className="w-full accent-purple-500 cursor-pointer opacity-60 hover:opacity-100 transition-opacity"
                                />
                            </div>

                            {/* Line Height */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center text-[10px] text-white/40 uppercase tracking-widest">
                                    <span>{t.line_density}</span>
                                    <span className="text-purple-300">{readerSettings.lineHeight}</span>
                                </div>
                                <input
                                    type="range" min="1.2" max="2.5" step="0.1"
                                    value={readerSettings.lineHeight}
                                    onChange={(e) => setReaderSettings(prev => ({ ...prev, lineHeight: parseFloat(e.target.value) }))}
                                    className="w-full accent-purple-500 cursor-pointer opacity-60 hover:opacity-100 transition-opacity"
                                />
                            </div>

                            {/* Letter Spacing */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center text-[10px] text-white/40 uppercase tracking-widest">
                                    <span>{t.vibration_gap}</span>
                                    <span className="text-purple-300">{readerSettings.letterSpacing}em</span>
                                </div>
                                <input
                                    type="range" min="0" max="0.2" step="0.01"
                                    value={readerSettings.letterSpacing}
                                    onChange={(e) => setReaderSettings(prev => ({ ...prev, letterSpacing: parseFloat(e.target.value) }))}
                                    className="w-full accent-purple-500 cursor-pointer opacity-60 hover:opacity-100 transition-opacity"
                                />
                            </div>

                            {/* Theme Selection */}
                            <div className="space-y-4 pt-4 border-t border-white/5">
                                <div className="text-[10px] text-white/40 uppercase tracking-widest mb-3">{t.atmosphere}</div>
                                <div className="grid grid-cols-4 gap-3">
                                    {Object.keys(themes).map(t => (
                                        <button
                                            key={t}
                                            onClick={() => setReaderSettings(prev => ({ ...prev, bgTheme: t }))}
                                            className={cn(
                                                "w-10 h-10 rounded-full border transition-all flex items-center justify-center relative",
                                                readerSettings.bgTheme === t ? "border-purple-400 scale-110 shadow-cosmic-glow" : "border-white/10 hover:border-white/30"
                                            )}
                                        >
                                            <div className={cn("w-6 h-6 rounded-full", themes[t].bg)} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <button
                    onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                    className="w-14 h-14 rounded-full bg-purple-600/10 backdrop-blur-3xl border border-purple-500/20 flex items-center justify-center text-purple-200 pointer-events-auto shadow-cosmic-glow hover:bg-purple-600/20 hover:scale-110 transition-all duration-500 group"
                >
                    <Type size={20} className={cn("transition-transform duration-700", isSettingsOpen ? "rotate-180" : "group-hover:rotate-12")} />
                </button>
            </div>

            <main className="relative z-10 pb-60 px-3 container mx-auto flex flex-col items-center">

                {/* ── Body: Ancient Scroll ─────────────────────── */}
                <section className="relative w-full max-w-5xl lg:max-w-6xl">


                    <motion.div
                        initial={{ opacity: 0, scaleY: 0.95 }}
                        whileInView={{ opacity: 1, scaleY: 1 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                        className="relative origin-top parchment-burn"
                    >
                        {/* Unified Scroll Base */}
                        <div className={cn("absolute inset-0 backdrop-blur-[50px] rounded-[3rem] border shadow-2xl transition-all duration-1000", currentTheme.bg, currentTheme.border)} />
                        <div className="parchment-texture absolute inset-0 rounded-[3rem] opacity-10 pointer-events-none" />

                        {/* Content Shell */}
                        <div className="relative z-10 px-8 md:px-24 py-24 md:py- f30lex flex-col items-center mb-10">

                            {/* Melodic Resonance Toggle */}
                            {post.theme?.music_url && (
                                <button
                                    onClick={toggleMusic}
                                    className={cn(
                                        "flex items-center gap-4 py-3 px-6 rounded-full border transition-all duration-700 pointer-events-auto group mb-10",
                                        isPlaying
                                            ? "bg-amber-400/10 border-amber-400/30 text-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.1)]"
                                            : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
                                    )}
                                >
                                    <div className="relative">
                                        <Headphones size={16} className={cn("transition-transform duration-700", isPlaying && "scale-110")} />
                                        {isPlaying && (
                                            <motion.div
                                                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                                                transition={{ duration: 2, repeat: Infinity }}
                                                className="absolute inset-0 bg-amber-400 blur-sm rounded-full"
                                            />
                                        )}
                                    </div>
                                    <div className="flex flex-col items-start overflow-hidden">
                                        <span className="text-[9px] font-space-grotesk tracking-[0.2em] uppercase leading-none mb-1">
                                            {isPlaying ? t.resonating : t.silent_void}
                                        </span>
                                        <span className="text-[8px] text-white/20 tracking-widest uppercase leading-none">{t.toggle_hint}</span>
                                    </div>
                                </button>
                            )}


                            <article className="w-full prose prose-invert max-w-none font-garamond selection:bg-purple-500/20 mystical-article">
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm, remarkBreaks]}
                                    components={{
                                        p: ({ children }) => (
                                            <motion.p
                                                initial={{ opacity: 0, y: 30 }}
                                                whileInView={{ opacity: 1, y: 0 }}
                                                viewport={{ once: true, margin: "-50px" }}
                                                transition={{ duration: 1.2 }}
                                                style={{
                                                    fontSize: `${readerSettings.fontSize}px`,
                                                    lineHeight: readerSettings.lineHeight,
                                                    letterSpacing: `${readerSettings.letterSpacing}em`
                                                }}
                                                className={cn("mb-12 tracking-wide whitespace-pre-wrap transition-all duration-500", currentTheme.text)}
                                            >
                                                {children}
                                            </motion.p>
                                        ),
                                        ul: ({ children }) => (
                                            <ul className="list-disc pl-8 space-y-4 mb-12 text-white/70" style={{ fontSize: `${readerSettings.fontSize}px`, lineHeight: readerSettings.lineHeight }}>
                                                {children}
                                            </ul>
                                        ),
                                        li: ({ children }) => (
                                            <li className="marker:text-fuchsia-400 pl-2">
                                                {children}
                                            </li>
                                        ),
                                        strong: ({ children }) => <strong className="font-bold text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">{children}</strong>,
                                        em: ({ children }) => <em className="italic text-fuchsia-300/80">{children}</em>,
                                        h2: ({ children }) => (
                                            <div className="my-20 flex flex-col items-center gap-6">
                                                <div className="constellation-divider h-px w-32" />
                                                <h2 className="font-cinzel text-3xl md:text-5xl text-purple-200 m-0 text-center tracking-widest">{children}</h2>
                                                <div className="constellation-divider h-px w-32" />
                                            </div>
                                        ),
                                        blockquote: ({ children }) => (
                                            <blockquote className="my-20 px-8 md:px-20 border-l-0 text-center relative py-12">
                                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-px bg-gradient-to-r from-transparent via-[#facc15]/40 to-transparent" />
                                                <div className="text-2xl md:text-3xl italic text-[#facc15]/90 font-light leading-relaxed drop-shadow-sacred-glow">
                                                    {children}
                                                </div>
                                                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-40 h-px bg-gradient-to-r from-transparent via-[#facc15]/40 to-transparent" />
                                            </blockquote>
                                        ),
                                        img: ({ src, alt }) => (
                                            <figure className="my-16 md:my-24 group relative rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl bg-white/[0.02]">
                                                <div className="relative overflow-hidden aspect-video md:aspect-[21/9]">
                                                    <img
                                                        src={src}
                                                        alt={alt}
                                                        className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-105"
                                                    />

                                                    {/* Cinematic Gradient Overlay */}
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />

                                                    {/* Glassmorphism Caption */}
                                                    {alt && (
                                                        <figcaption className="absolute bottom-0 left-0 right-0 p-6 md:p-10 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 flex flex-col justify-end">
                                                            <div className="w-12 h-1 bg-gradient-to-r from-purple-500 to-amber-500 mb-4 rounded-full opacity-0 group-hover:opacity-100 transition-opacity delay-100" />
                                                            <span className="font-garamond italic text-xl md:text-2xl text-white/90 leading-relaxed drop-shadow-md">
                                                                "{alt}"
                                                            </span>
                                                        </figcaption>
                                                    )}
                                                </div>
                                            </figure>
                                        ),
                                        table: ({ children }) => (
                                            <div className="overflow-x-auto my-16 rounded-[2rem] border border-white/10 bg-white/[0.02] backdrop-blur-xl shadow-2xl">
                                                <table className="w-full border-collapse text-left">{children}</table>
                                            </div>
                                        ),
                                        thead: ({ children }) => <thead className="bg-white/[0.03] text-white/90 font-space-grotesk uppercase tracking-[0.3em] text-[10px]">{children}</thead>,
                                        th: ({ children }) => <th className="px-10 py-6 border-b border-white/10 font-medium font-cinzel">{children}</th>,
                                        td: ({ children }) => <td className="px-10 py-6 border-b border-white/[0.03] text-white/60 font-garamond italic">{children}</td>,
                                        tr: ({ children }) => <tr className="hover:bg-white/[0.01] transition-colors">{children}</tr>
                                    }}
                                >
                                    {post.caption || ''}
                                </ReactMarkdown>
                            </article>

                            {/* Artifact Gallery - Smart Masonry with controlled sizing */}
                            <div className={cn(
                                "w-full mt-10 md:mt-32 gap-4 md:gap-6",
                                post.media?.length > 3
                                    ? "columns-1 md:columns-2 lg:columns-3 space-y-4 md:space-y-6"
                                    : "flex flex-col items-center space-y-12 mx-auto max-w-4xl"
                            )}>
                                {post.media?.slice(1).map((media, idx) => (
                                    <motion.div
                                        key={media.id}
                                        initial={{ opacity: 0, y: 30 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, margin: "-100px" }}
                                        transition={{ duration: 1.2, delay: (idx % 3) * 0.15 }}
                                        className="break-inside-avoid relative group mb-4 md:mb-6"
                                    >
                                        {/* Aura Glow */}
                                        <div className="absolute -inset-4 bg-purple-500/5 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

                                        <div className="relative rounded-2xl md:rounded-[2.5rem] overflow-hidden border border-white/10 bg-white/[0.03] shadow-cosmic-glow group-hover:shadow-cosmic-glow-lg transition-all duration-700">
                                            {media.type === 'video' ? (
                                                <video src={media.url} controls className="w-full h-auto object-cover" />
                                            ) : media.type === 'audio' ? (
                                                <div className="w-full p-8 bg-gradient-to-br from-purple-950/40 to-black/60 flex flex-col items-center gap-4">
                                                    <Volume2 size={32} className="text-purple-300 animate-pulse" />
                                                    <audio src={media.url} controls className="w-full" />
                                                </div>
                                            ) : (
                                                <img
                                                    src={media.url}
                                                    alt={media.caption || ''}
                                                    className="w-full h-auto max-h-[80vh] object-contain mx-auto transition-transform duration-[4s] group-hover:scale-105"
                                                />
                                            )}
                                        </div>

                                        {media.caption && (
                                            <p className="font-garamond italic text-white text-lg md:text-lg text-center tracking-wide leading-relaxed mt-4">
                                                "{media.caption}"
                                            </p>
                                        )}
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </section>

                {/* ── Ritual Footer ───────────────────────────── */}
                <footer className="w-full max-w-4xl mt-20 md:mt-40 lg:mt-20 text-center space-y-24">
                    <div className="space-y-8 flex flex-col items-center">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                            className="w-24 h-24 border border-purple-500/10 rounded-full flex items-center justify-center"
                        >
                            <Compass className="text-purple-400 opacity-40" size={40} />
                        </motion.div>
                        <motion.p
                            className="text-2xl md:text-3xl font-garamond italic text-white/30 tracking-wide"
                            style={{ textShadow: "0 0 20px rgba(167, 139, 250, 0.2)" }}
                        >
                            {t.unsealed_msg}
                        </motion.p>
                    </div>

                    <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                        <motion.button
                            whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(192, 38, 211, 0.3)" }}
                            whileTap={{ scale: 0.95 }}
                            className="px-12 py-6 rounded-full bg-white/5 border border-white/10 text-[10px] font-space-grotesk tracking-[0.4em] text-white/60 hover:text-white transition-all flex items-center gap-5 group"
                        >
                            <Share2 size={16} className="text-fuchsia-400 group-hover:animate-pulse" />
                            {t.send_gratitude}
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(167, 139, 250, 0.3)" }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/inner-world')}
                            className="px-12 py-6 rounded-full bg-purple-600/10 border border-purple-500/20 text-[10px] font-space-grotesk tracking-[0.4em] text-purple-200 hover:bg-purple-600/20 transition-all flex items-center gap-5 group"
                        >
                            <Star size={16} className="text-yellow-400 group-hover:animate-spin-slow" />
                            {t.find_similar}
                        </motion.button>
                    </div>

                    <div className="h-px w-full bg-gradient-to-r from-transparent via-white/5 to-transparent mt-32" />
                </footer>
            </main>

            {/* Mobile orchestration button removed */}

            {/* ── Entry Portal (The Unsealing) ──────────────── */}
            <AnimatePresence>
                {isSealed && (
                    <motion.div
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1 }}
                        className="fixed inset-0 z-[100] bg-[#030308] flex flex-col items-center justify-center overflow-hidden"
                    >
                        {/* Cosmic Rings */}
                        <div className="absolute w-[800px] h-[800px] border border-purple-500/10 rounded-full animate-spin-slow" />
                        <div className="absolute w-[600px] h-[600px] border border-fuchsia-500/10 rounded-full animate-spin-slow-reverse" />

                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-center z-10"
                        >
                            <Compass size={100} className="mx-auto text-purple-500 mb-12 animate-pulse" />
                            <h2 className="text-3xl font-cinzel tracking-[1.5em] text-purple-100/60 ml-[1.5em]">{t.unsealing}</h2>
                            <p className="mt-6 text-[10px] font-space-grotesk tracking-[0.8em] text-white/20">{t.accessing}</p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}