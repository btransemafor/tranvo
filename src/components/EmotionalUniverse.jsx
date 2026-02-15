import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence, } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    CloudRain, Moon, Flower, Flame, Play, Volume2, X, Search, Sparkles, Music2, Save, PlusCircle, Edit2, Trash2, Heart, Share2,
    Image as ImageIcon, Video, Music, Info, Calendar, MessageCircle, MoreHorizontal, Globe, PenTool
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import api from '../services/api';
import { parseDate } from '../lib/utils';
import PostCreator from './PostCreator';
import SoulFeaturedPost from './SoulFeaturedPost';
import MoodFilter from './MoodFilter';
import MessageExperience from './MessageExperience';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
// Helper for classes
// Helper for classes
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

// --- CONFIGURATION ---
const DEFAULT_MOODS = [
    { id: 'all', label: 'Tất cả', icon: '✨' },
    { id: 'Lonely', label: 'Cô đơn', icon: '🌙' },
    { id: 'Healing', label: 'Chữa lành', icon: '🌸' },
    { id: 'Nostalgic', label: 'Hoài niệm', icon: '🕰️' },
    { id: 'Peaceful', label: 'Bình yên', icon: '🌊' },
    { id: 'Transformation', label: 'Chuyển hóa', icon: '🦋' },
    { id: 'Love', label: 'Yêu thương', icon: '❤️' },
];

/*  WHEN 'Lonely' THEN 'Cô đơn'
    WHEN 'Healing' THEN 'Chữa lành'
    WHEN 'Nostalgic' THEN 'Hoài niệm'
    WHEN 'Peaceful' THEN 'Bình yên'
    WHEN 'Transformation' THEN 'Chuyển hóa'
    WHEN 'Love' THEN 'Yêu thương' */

const MOOD_ICON_MAP = {
    'CloudRain': CloudRain,
    'Moon': Moon,
    'Flower': Flower,
    'Flame': Flame,
    'Sparkles': Sparkles
};

// --- SUB-COMPONENTS ---

const PostModal = ({ postId, onClose, currentLang }) => {
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (postId) {
            fetchDetail();
        }
    }, [postId]);

    const fetchDetail = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/posts/${postId}`);
            if (res.success) setPost(res.data);
        } catch (err) { console.error("Detail failed:", err); }
        finally { setLoading(false); }
    };

    const handleReadMore = () => {
        onClose();
        navigate(`/memory/${postId}`);
    };

    if (loading) return (
        <div className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-3xl flex items-center justify-center">
            <div className="w-12 h-12 border-2 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
        </div>
    );
    if (!post) return null;

    const hasMedia = post.media_preview?.type === 'image' || post.media_preview?.type === 'video';

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-10 bg-[#050510]/95 backdrop-blur-2xl"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, y: 40, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.9, y: 40, opacity: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="relative w-full max-w-6xl h-[95vh] md:h-[75vh] bg-[#0d0d16] border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row pointer-events-auto"
                onClick={e => e.stopPropagation()}
            >
                <button onClick={onClose} className="absolute top-8 right-8 z-50 p-4 rounded-full bg-black/40 hover:bg-white/10 border border-white/10 text-white transition-all">
                    <X size={24} />
                </button>

                {/* Left: Media Content */}
                <div className="w-full md:w-[45%] h-full relative bg-black/20 flex items-center justify-center overflow-hidden border-r border-white/5">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={post.media?.[0]?.url}
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            className="w-full h-full"
                        >
                            {post.media?.[0]?.type === 'image' && (
                                <img src={post.media[0].url} className="w-full h-full object-cover" />
                            )}
                            {post.media?.[0]?.type === 'video' && (
                                <div className="relative w-full h-full">
                                    <video src={post.media[0].url} controls className="w-full h-full object-contain" />
                                </div>
                            )}
                            {post.media?.[0]?.type === 'audio' && (
                                <div className="w-full h-full flex flex-col items-center justify-center gap-10">
                                    <div className="w-48 h-48 rounded-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-white/10 flex items-center justify-center shadow-3xl">
                                        <Volume2 size={80} className="text-purple-300 animate-pulse" />
                                    </div>
                                    <audio src={post.media[0].url} controls className="w-2/3 h-10" />
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {/* Atmospheric effects */}
                    {post.background_effect === 'stars' && <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none" />}
                </div>

                {/* Right: Narrative Content */}
                <div className="w-full md:w-[55%] h-full p-8 md:p-8 flex flex-col justify-between overflow-y-auto custom-scrollbar">
                    <div className="space-y-12">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <span className="text-3xl">{post.mood?.icon}</span>
                                <div>
                                    <p className="text-[10px] tracking-[0.4em] uppercase text-white/30 font-be">Mood</p>
                                    <p className="text-md font-fraunces italic text-purple-200">{(currentLang === 'vi' && post.mood?.name_vi) ? post.mood.name_vi : post.mood?.name}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] tracking-[0.4em] uppercase text-white/30 font-be">Timeline</p>
                                <p className="text-xs font-mono text-white/60">{parseDate(post.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h2 className="text-3xl md:text-4xl lg:text-5xl font-fraunces text-white leading-tight italic">
                                {post.title}
                            </h2>
                            <div className="w-20 h-1 bg-gradient-to-r from-purple-500 to-transparent rounded-full" />

                            <div className="text-sm md:text-md text-purple-100/70 font-be font-light leading-relaxed mystical-caption line-clamp-[10]">
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm, remarkBreaks]}
                                    components={{
                                        p: ({ children }) => <p className="mb-4 last:mb-0">{children}</p>,
                                        ul: ({ children }) => <ul className="list-disc pl-6 space-y-2 mb-6">{children}</ul>,
                                        li: ({ children }) => <li className="marker:text-purple-400/50">{children}</li>,
                                        strong: ({ children }) => <strong className="font-medium text-white/90">{children}</strong>,
                                        em: ({ children }) => <em className="italic text-purple-200/60">{children}</em>
                                    }}
                                >
                                    {post.caption}
                                </ReactMarkdown>
                            </div>
                            <button
                                onClick={handleReadMore}
                                className="group flex items-center gap-3 text-purple-300/80 hover:text-white transition-all font-be text-xs tracking-widest uppercase"
                            >
                                <Sparkles size={14} className="group-hover:rotate-12 transition-transform" />
                                Step into this memory
                            </button>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {post.categories?.map(cat => (
                                <span key={cat} className="px-5 py-2 rounded-full text-[10px] tracking-[0.2em] uppercase font-be bg-white/5 border border-white/10 text-white/50">{cat}</span>
                            ))}
                            {post.tags?.map(tag => (
                                <span key={tag} className="px-5 py-2 rounded-full text-[10px] tracking-[0.2em] uppercase font-be bg-purple-500/10 border border-purple-500/20 text-purple-300">#{tag}</span>
                            ))}
                        </div>
                    </div>

                    <div className="pt-12 flex items-center justify-between border-t border-white/5 mt-12">
                        <div className="flex gap-8">
                            {post.reactions?.map(reaction => (
                                <button key={reaction.type} className="flex items-center gap-2 group">
                                    <span className="text-2xl group-hover:scale-125 transition-transform">{reaction.type}</span>
                                    <span className="text-sm font-mono text-white/40">{reaction.count}</span>
                                </button>
                            ))}
                            {post.reactions?.length === 0 && (
                                <button className="flex items-center gap-3 text-white/20 hover:text-white transition-colors">
                                    <Heart size={20} />
                                    <span className="text-[10px] uppercase tracking-widest">Connect</span>
                                </button>
                            )}
                        </div>
                        <button className="p-4 rounded-2xl bg-white/5 border border-white/10 text-white/40 hover:text-white transition-all">
                            <Share2 size={20} />
                        </button>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

const PostCard = ({ post, onClick, index, isCreator, onDelete, onSetPriority, currentLang }) => {
    // Organic tilts and offsets to break the grid monotony
    // Some are straight (0deg), some tilt left/right
    const tilts = ['rotate-0', 'rotate-[-2deg]', 'rotate-[1deg]', 'rotate-0', 'rotate-[-1deg]', 'rotate-[2deg]', 'rotate-[-3deg]', 'rotate-[3deg]'];
    const tilt = tilts[index % tilts.length];

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const marginTop = index % 4 === 0 ? 'mt-0' : index % 3 === 0 ? 'mt-8' : 'mt-4';

    // Force square aspect ratio for images
    const aspect = 'aspect-square';
    const hasMedia = post.media_preview?.type === 'image' || post.media_preview?.type === 'video';

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, filter: 'blur(10px)', transition: { duration: 0.3 } }}
            transition={{ duration: 0.8, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ scale: 1.05, zIndex: 10, rotate: 0 }} // Straighten on hover
            className={cn(
                "relative group cursor-pointer break-inside-avoid mb-8 md:mb-12 origin-center transform-gpu w-full mx-auto",
                tilt,
                marginTop,
                !hasMedia ? "max-w-[90vw] md:max-w-[380px]" : "max-w-[90vw] md:max-w-[600px]"
            )}
            onClick={() => onClick(post.id)}
            onMouseLeave={() => setIsMenuOpen(false)}
        >
            {/* Main Card Container */}
            <div className={cn(
                "relative overflow-hidden rounded-[22px] transition-all duration-700",
                "bg-[#1e1e38]", // Softer base for glass contrast
                "border border-white/10", // Subtle outline
                "backdrop-blur-[8px]",
                "shadow-[0_0_15px_rgba(0,0,0,0.5)]",
                "group-hover:shadow-[0_0_50px_rgba(168,85,247,0.4)]"
            )}>

                {/* Gradient Border Pseudo-element */}
                <div className="absolute inset-0 rounded-[22px] p-[1px] bg-gradient-to-br from-purple-500/30 via-transparent to-amber-500/30 group-hover:from-purple-400 group-hover:to-amber-400 transition-all duration-700 -z-10" />

                {/* Inner Glow (Violet) */}
                <div className="absolute inset-0 rounded-[22px] shadow-[inset_0_0_40px_rgba(168,85,247,0.15)] pointer-events-none z-20 transition-opacity group-hover:opacity-100" />

                {/* Image / Media Area */}
                <div
                    className={cn(
                        "relative w-full overflow-hidden",
                        hasMedia ? aspect : "aspect-[9/4] sm:aspect-[7/4]"
                    )}
                >
                    {hasMedia ? (
                        <>
                            {/* Paper Texture Overlay (Parchment) */}
                            <div className="absolute inset-0 z-10 opacity-10 mix-blend-multiply pointer-events-none"
                                style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/old-map.png')" }}
                            />

                            {/* Main Image with Cosmic Filter */}
                            <img
                                src={post.media_preview.thumbnail_url || post.media_preview.url}
                                alt={post.title}
                                className="w-full h-full object-cover transition-all duration-700 
                                    filter brightness-[0.8] contrast-[1.1] saturate-[0.7] hue-rotate-[15deg]
                                    group-hover:scale-110 group-hover:brightness-[1.1] group-hover:saturate-[0.9] group-hover:hue-rotate-[0deg]"
                            />

                            {/* Vignette & Tint */}
                            <div className="absolute inset-0 z-10 bg-purple-900/10 mix-blend-overlay group-hover:opacity-0 transition-opacity duration-500" />
                            <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#0a0a1f] via-transparent to-transparent opacity-90" />

                            {/* Subtle Star Scatter */}
                            <div className="absolute inset-0 z-10 opacity-30 mix-blend-screen pointer-events-none"
                                style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/stardust.png')" }}
                            />
                        </>
                    ) : (
                        <div className="w-full h-full min-h-[120px] bg-gradient-to-br from-[#1a102e] to-[#0f0f1f] flex flex-col items-center justify-center gap-2 relative text-center">
                            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
                            <div className="absolute inset-0 opacity-20 mix-blend-screen" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/diamond-upholstery.png')" }} />
                            <span className="text-3xl opacity-70 drop-shadow-[0_0_12px_rgba(168,85,247,0.5)]">{post.mood?.icon || '✨'}</span>
                            <span className="text-[9px] tracking-[0.5em] uppercase text-white/40">⋆⁺₊⋆ ☾ ⋆⁺₊⋆</span>
                        </div>
                    )}

                    {/* Date Badge - Futuristic Monospace */}
                    <div className="absolute top-3 right-3 md:top-4 md:right-4 z-30 px-2 py-1 md:px-3 bg-black/40 backdrop-blur-xl rounded border border-white/10 text-[7px] md:text-[8px] font-mono tracking-[0.2em] text-amber-100/70 shadow-[0_0_10px_rgba(251,191,36,0.1)]">
                        {parseDate(post.created_at).toLocaleDateString(currentLang === 'vi' ? 'vi-VN' : 'en-US', { day: '2-digit', month: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' })}
                        <span className="mx-2 text-purple-400">|</span>
                        {parseDate(post.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Ho_Chi_Minh' })}
                    </div>
                </div>

                {/* Content Area */}
                <div className={cn(
                    "relative p-5 md:p-6 z-20",
                    hasMedia ? "-mt-10 md:-mt-16" : "mt-0"
                )}>
                    <div className="flex items-center gap-2 mb-4 opacity-70 group-hover:opacity-100 transition-opacity">
                        <span className="text-xl drop-shadow-[0_0_5px_rgba(168,85,247,0.5)]">{post.mood?.icon}</span>
                        <span className="text-[9px] uppercase tracking-[0.3em] font-be text-purple-200/80">
                            {(currentLang === 'vi' && post.mood?.name_vi) ? post.mood.name_vi : post.mood?.name}
                        </span>
                        {post.isFeatured && (
                            <span className="ml-auto text-[8px] bg-purple-500/20 text-purple-200 px-2 py-0.5 rounded border border-purple-500/30">
                                PRIORITY
                            </span>
                        )}
                    </div>

                    <h3 className="text-[1.5rem] md:text-[1.75rem] font-cinzel font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-100 to-amber-100 mb-3 group-hover:from-white group-hover:to-white transition-colors leading-tight drop-shadow-[0_0_12px_rgba(167,139,250,0.45)]">
                        {post.title}
                    </h3>

                    <div className="flex items-center gap-3 mb-3">
                        <div className="h-px w-12 bg-gradient-to-r from-transparent via-purple-300/60 to-transparent" />
                        <Sparkles size={12} className="text-amber-200/80" />
                        <div className="h-px w-12 bg-gradient-to-r from-transparent via-purple-300/60 to-transparent" />
                    </div>

                    <div className="text-[1.05rem] md:text-[1.1rem] font-be font-light leading-[1.75] line-clamp-3 text-white/80 group-hover:text-white/90 transition-all">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm, remarkBreaks]}
                            components={{
                                p: ({ children }) => <p className="mb-1 last:mb-0">{children}</p>,
                                strong: ({ children }) => <strong className="font-semibold text-white/95">{children}</strong>,
                                em: ({ children }) => <em className="italic text-purple-200/70">{children}</em>,
                                a: ({ children, href }) => <a href={href} className="text-purple-300 underline underline-offset-2">{children}</a>,
                            }}
                        >
                            {post.caption_preview || ''}
                        </ReactMarkdown>
                    </div>

                    {/* Floating Micro-Stars on Hover */}
                    <div className="absolute top-0 right-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                        <Sparkles size={16} className="text-amber-200 absolute -top-10 right-4 animate-ping" style={{ animationDuration: '2s' }} />
                        <Sparkles size={12} className="text-purple-300 absolute -top-4 right-10 animate-pulse" />
                    </div>

                    {/* Bottom Glow Line */}
                    <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/60 to-transparent scale-x-50 opacity-0 group-hover:opacity-100 group-hover:scale-x-100 transition-all duration-700" />
                </div>
            </div>

            {/* Admin Controls - Facebook Style Menu */}
            {isCreator && (
                <div className="absolute top-3 right-3 z-50">
                    <button
                        onClick={(e) => { e.stopPropagation(); setIsMenuOpen(!isMenuOpen); }}
                        className="p-2 md:p-2.5 rounded-full bg-black/40 hover:bg-white/10 text-white/60 hover:text-white backdrop-blur-md border border-white/5 transition-all shadow-lg"
                    >
                        <MoreHorizontal size={16} />
                    </button>

                    <AnimatePresence>
                        {isMenuOpen && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 10, originY: 0 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                                className="absolute right-0 mt-2 w-48 bg-[#0f0f1a] border border-white/10 rounded-xl shadow-2xl backdrop-blur-xl overflow-hidden z-50 flex flex-col py-1"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {/* Set Featured */}
                                <button
                                    onClick={() => { onSetPriority(post.id); setIsMenuOpen(false); }}
                                    className="px-4 py-3 flex items-center gap-3 text-left hover:bg-white/5 transition-colors group/item"
                                >
                                    <Globe size={14} className={post.isFeatured ? "text-amber-400" : "text-white/40 group-hover/item:text-amber-200"} />
                                    <div className="flex flex-col">
                                        <span className="text-xs text-white/90 font-medium">Set Priority</span>
                                        <span className="text-[9px] text-white/30">Make this memory main</span>
                                    </div>
                                </button>

                                {/* Edit */}
                                <button
                                    onClick={async (e) => {
                                        e.stopPropagation();
                                        try {
                                            const res = await api.get(`/posts/${post.id}`);
                                            if (res.success) {
                                                window.dispatchEvent(new CustomEvent('soul-trigger-edit-post', { detail: res.data }));
                                                setIsMenuOpen(false);
                                            }
                                        } catch (err) {
                                            console.error("Fetch detail failed:", err);
                                        }
                                    }}
                                    className="px-4 py-3 flex items-center gap-3 text-left hover:bg-white/5 transition-colors group/item border-t border-white/5"
                                >
                                    <PenTool size={14} className="text-white/40 group-hover/item:text-purple-300" />
                                    <span className="text-xs text-white/80">Edit Memory</span>
                                </button>

                                {/* Delete */}
                                <button
                                    onClick={async (e) => {
                                        e.stopPropagation();
                                        if (window.confirm("Bác có chắc muốn xóa mảnh hồn này không?")) {
                                            try {
                                                await api.delete(`/posts/${post.id}`);
                                                onDelete(post.id);
                                                setIsMenuOpen(false);
                                            } catch (err) {
                                                console.error("Delete failed:", err);
                                            }
                                        }
                                    }}
                                    className="px-4 py-3 flex items-center gap-3 text-left hover:bg-red-500/10 transition-colors group/item border-t border-white/5"
                                >
                                    <Trash2 size={14} className="text-white/40 group-hover/item:text-red-400" />
                                    <span className="text-xs text-white/80 group-hover/item:text-red-300">Delete Memory</span>
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}
        </motion.div>
    );
};

const EmotionalUniverse = () => {
    const navigate = useNavigate();
    const { isCreator } = useAuth();
    const { language, t } = useLanguage();
    const [activeMood, setActiveMood] = useState('all');
    const [selectedPostId, setSelectedPostId] = useState(null);
    const [posts, setPosts] = useState([]);
    const [dynamicMoods, setDynamicMoods] = useState(DEFAULT_MOODS);
    const [loading, setLoading] = useState(true);
    const [showAIExperience, setShowAIExperience] = useState(false);
    const [settings, setSettings] = useState({});

    const fetchMoods = useCallback(async () => {
        try {
            const res = await api.get('/moods');
            if (res.success) {
                console.log('res', res);
                const mapped = res.data.map(m => ({
                    id: m.id,
                    name: m.name,
                    name_vi: m.name_vi,
                    label: m.name,
                    icon: m.icon,
                    color: m.color_code
                }));
                setDynamicMoods([{ id: 'all', name: 'All', name_vi: 'Tất cả', icon: '🌌', label: 'All' }, ...mapped]);
            }
        } catch (err) { console.error("Moods failed:", err); }
    }, []);

    const fetchPosts = useCallback(async () => {
        setLoading(true);
        try {
            const moodParam = activeMood === 'all' ? '' : `?mood_id=${activeMood}`;
            const res = await api.get(`/posts${moodParam}`);
            // Chỉ lấy Post isFeatured = true 
            // Sắp xếp theo created_at giảm dần
            console.log('res', res);

            if (res.success && res.data.posts) setPosts(res.data.posts.filter(post => post.isFeatured).sort((a, b) => parseDate(b.created_at) - parseDate(a.created_at)));
        } catch (err) { console.error("Posts failed:", err); }
        finally { setLoading(false); }
    }, [activeMood]);

    /// Fetch key settings
    const fetchSettings = useCallback(async () => {
        try {
            const res = await api.get('/settings');
            if (res.success) {
                console.log('res', res);
                setSettings(res.data);
            }
        } catch (err) { console.error("Settings failed:", err); }
    }, []);

    useEffect(() => {
        const handleCreated = () => fetchPosts();
        window.addEventListener('soul-post-created', handleCreated);
        return () => window.removeEventListener('soul-post-created', handleCreated);
    }, [fetchPosts]);

    const deletePost = async (id) => {
        if (!window.confirm('Delete this memory?')) return;
        try {
            await api.delete(`/posts/${id}`);
            fetchPosts();
        } catch (err) { alert('Failed to delete.'); }
    };

    const handleSetPriority = async (id) => {
        try {
            const res = await api.put(`/posts/${id}/featured`);
            if (res.success) {
                // Update local settings to reflect change immediately in SoulFeaturedPost
                setSettings(prev => ({ ...prev, featured_post_id: id }));
                fetchPosts(); // Refresh list to show Priority badge
            }
        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => { fetchMoods(); }, [fetchMoods]);
    useEffect(() => {
        fetchPosts();
        // Listener for refreshes
        const handleRefresh = () => fetchPosts();
        window.addEventListener('soul-post-created', handleRefresh);
        window.addEventListener('soul-post-updated', handleRefresh);
        return () => {
            window.removeEventListener('soul-post-created', handleRefresh);
            window.removeEventListener('soul-post-updated', handleRefresh);
        };
    }, [activeMood, fetchPosts]);
    useEffect(() => { fetchSettings(); }, [fetchSettings]);

    const displayMoods = useMemo(() => dynamicMoods.map(m => ({
        ...m,
        label: (language === 'vi' && m.name_vi) ? m.name_vi : m.name
    })), [dynamicMoods, language]);

    return (
        <div id="emotional-universe" className="relative min-h-screen w-full bg-transparent text-white font-be pb-20 md:pb-32 overflow-x-clip">
            {/* Background Ambience */}
            <div className="fixed inset-0 pointer-events-none z-0">
                {/* <div className="absolute inset-0 bg-[#050510]" /> */}
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.5, 0.3],
                        rotate: [0, 10, 0]
                    }}
                    transition={{ duration: 25, repeat: Infinity }}
                    className="absolute -top-1/4 -left-1/4 w-[150%] h-[150%] bg-purple-900/10 blur-[60px] md:blur-[180px] rounded-full"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.2, 0.4, 0.2],
                        rotate: [0, -15, 0]
                    }}
                    transition={{ duration: 30, repeat: Infinity, delay: 2 }}
                    className="absolute -bottom-1/4 -right-1/4 w-[150%] h-[150%] bg-indigo-900/10 blur-[60px] md:blur-[180px] rounded-full"
                />

                {/* Grain Texture */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay hidden md:block" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />
            </div>

            {/* Galaxy Mode Filter (Integrated Header + Constellation) */}
            <div className="relative z-10">
                <MoodFilter
                    moods={displayMoods}
                    activeMood={activeMood}
                    onChange={setActiveMood}
                />
            </div>


            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-10 flex justify-center md:mb-5">
                {/* Message Experience Trigger */}
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.7 }}
                    whileHover={{ opacity: 1, scale: 1.05, textShadow: "0 0 8px rgba(168,85,247,0.5)" }}
                    onClick={() => setShowAIExperience(true)}
                    className="flex items-center gap-2 text-purple-200/60 text-[10px] sm:text-xs uppercase tracking-[0.3em] font-light hover:text-purple-200 transition-all duration-300 border-b border-transparent hover:border-purple-300/30 pb-1"
                >
                    <Sparkles size={14} className="animate-pulse" />
                    <span>{t.universe.listen_trigger}</span>
                </motion.button>
            </div>




            {/* AI Experience Modal */}
            <AnimatePresence>
                {showAIExperience && (
                    <MessageExperience onClose={() => setShowAIExperience(false)} />
                )}
            </AnimatePresence>



            {/*  Bài viết nổi bật  */}
            <SoulFeaturedPost featuredPostId={settings?.featured_post_id} />

            {/* Posts Grid */}
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
                {loading ? (
                    <div className="h-96 flex flex-col items-center justify-center gap-6">
                        <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                        <span className="text-[10px] tracking-[0.5em] uppercase text-white/20">{t.universe.syncing}</span>
                    </div>
                ) : (
                    <>
                        <motion.div layout className="columns-1 md:columns-2 xl:columns-3 gap-6 md:gap-8 space-y-6 md:space-y-8 mb-20 md:mb-24">
                            <AnimatePresence mode='popLayout'>
                                {posts.map((post, index) => (
                                    <PostCard
                                        key={post.id}
                                        post={post}
                                        index={index}
                                        onClick={setSelectedPostId}
                                        isCreator={isCreator}
                                        onDelete={deletePost}
                                        onSetPriority={handleSetPriority}
                                        currentLang={language}
                                    />
                                ))}
                            </AnimatePresence>
                        </motion.div>

                        {/* Explore All - Constellation Button */}
                        {posts.length > 0 && (
                            <div className="flex justify-center pb-20">
                                <motion.button
                                    whileHover="hover"
                                    initial="initial"
                                    onClick={() => navigate('/archive')}
                                    className="relative group px-10 py-4 bg-transparent text-white font-be uppercase tracking-[0.4em] text-xs transition-colors hover:text-purple-200"
                                >
                                    <span className="relative z-10">{t.universe.explore_all}</span>

                                    {/* Constellation Lines (Top) */}
                                    <motion.div
                                        className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"
                                        variants={{
                                            initial: { scaleX: 0.5, opacity: 0.3 },
                                            hover: { scaleX: 1, opacity: 1 }
                                        }}
                                        transition={{ duration: 0.5 }}
                                    />
                                    <motion.div
                                        className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"
                                        variants={{
                                            initial: { scaleX: 0.5, opacity: 0.3 },
                                            hover: { scaleX: 1, opacity: 1 }
                                        }}
                                        transition={{ duration: 0.5 }}
                                    />

                                    {/* Glowing Stars */}
                                    <motion.div
                                        className="absolute top-1/2 -left-4 w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_10px_white]"
                                        variants={{
                                            initial: { opacity: 0, x: 10 },
                                            hover: { opacity: 1, x: 0 }
                                        }}
                                    />
                                    <motion.div
                                        className="absolute top-1/2 -right-4 w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_10px_white]"
                                        variants={{
                                            initial: { opacity: 0, x: -10 },
                                            hover: { opacity: 1, x: 0 }
                                        }}
                                    />
                                </motion.button>
                            </div>
                        )}

                        {!posts.length && (
                            <div className="h-64 flex flex-col items-center justify-center gap-4 text-white/10 italic font-light tracking-widest">
                                <Sparkles size={40} className="mb-4 opacity-10" />
                                <p>{t.universe.no_posts}</p>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Modals */}
            <AnimatePresence>
                {/* Modals */}
                <AnimatePresence>
                    {selectedPostId && <PostModal postId={selectedPostId} onClose={() => setSelectedPostId(null)} currentLang={language} />}
                </AnimatePresence>
            </AnimatePresence>


            {/* Float Button removed in favor of global CMSOverlay */}
        </div >
    );
};

export default EmotionalUniverse;
