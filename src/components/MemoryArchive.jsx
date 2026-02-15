import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import { Clock, ArrowUp, Compass, Wind, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { cn, parseDate } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import MoodFilter from './MoodFilter';
import { Edit2, Trash2, MoreVertical } from 'lucide-react';

// --- HIỆU ỨNG ANIMATION CHUNG ---
const blurClearVariants = {
    hidden: { opacity: 0, filter: 'blur(20px)', y: 40 },
    visible: {
        opacity: 1,
        filter: 'blur(0px)',
        y: 0,
        transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] }
    },
    exit: {
        opacity: 0,
        filter: 'blur(10px)',
        scale: 0.95,
        transition: { duration: 0.6 }
    }
};

// --- 1. ATMOSPHERIC HEADER ---
const AtmosphericHeader = () => (
    <section className="relative h-[30vh] md:h-[90vh] flex flex-col items-center justify-center text-center px-6 pointer-events-none">
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 3 }}
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,_rgba(167,139,250,0.08)_0%,_transparent_60%)]"
        />
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="z-10 mt-20"
        >
            <div className="w-px bg-gradient-to-b from-transparent via-amber-200/40 to-transparent mx-auto mb-16 animate-pulse" />
            <h1 className="text-7xl md:text-[12rem] font-serif italic text-white/95 mb-8 font-extralight tracking-tighter leading-none select-none">
                Archives
            </h1>
            <p className="max-w-xl mx-auto text-[10px] md:text-xs font-be uppercase tracking-[0.8em] text-white/30 leading-loose">
                As the mist clears, the soul remembers
            </p>
        </motion.div>
    </section>
);

// --- 2. TIMELINE NAVIGATOR (SIDEBAR) ---
const TimelineNavigator = ({ timeline, currentYear, onYearClick, isCollapsed }) => (
    <motion.aside
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        className="fixed right-6 md:right-12 top-1/2 -translate-y-1/2 z-[60] flex flex-col items-center gap-12"
    >
        <div className="w-px h-16 bg-gradient-to-b from-transparent to-white/10" />
        <div className="flex flex-col gap-6">
            {timeline.map((item) => (
                <button
                    key={item.year}
                    onClick={() => onYearClick(item.year)}
                    className="group relative flex items-center justify-center p-2"
                >
                    <AnimatePresence>
                        {(!isCollapsed || currentYear === item.year) && (
                            <motion.span
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 10 }}
                                className={cn(
                                    "absolute right-10 text-[9px] font-be uppercase tracking-[0.5em] transition-all duration-700 whitespace-nowrap",
                                    currentYear === item.year ? "text-amber-200 opacity-100" : "text-white/20 opacity-0 group-hover:opacity-100"
                                )}
                            >
                                {item.year}
                            </motion.span>
                        )}
                    </AnimatePresence>
                    <div className={cn(
                        "w-1.5 h-1.5 rounded-full border transition-all duration-700",
                        currentYear === item.year
                            ? "bg-amber-400 border-amber-400 scale-[1.8] shadow-[0_0_15px_rgba(251,191,36,0.6)]"
                            : "bg-transparent border-white/20 group-hover:border-white/50"
                    )} />
                </button>
            ))}
        </div>
        <div className="w-px h-16 bg-gradient-to-t from-transparent to-white/10" />
    </motion.aside>
);

// --- 3. MOOD FILTER (reuses PlanetaryMoodFilter from inner-world) ---
// Now imported from MoodFilter.jsx

// --- 4. MEMORY FRAGMENT CARD ---
const MemoryFragmentCard = ({ memory, index, currentLang, onRefresh, onRelive }) => {
    const isEven = index % 2 === 0;
    const { isCreator } = useAuth();

    const handleEdit = async (e) => {
        e.stopPropagation();
        try {
            const res = await api.get(`/posts/${memory.id}`);
            if (res.success) {
                window.dispatchEvent(new CustomEvent('soul-trigger-edit-post', { detail: res.data }));
            }
        } catch (err) {
            console.error("Fetch detail failed:", err);
        }
    };

    const handleDelete = async (e) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to forget this memory forever?")) {
            try {
                await api.delete(`/posts/${memory.id}`);
                onRefresh();
            } catch (err) {
                console.error("Delete failed:", err);
            }
        }
    };

    return (
        <motion.div
            variants={blurClearVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-150px" }}
            className={cn(
                "relative w-full flex mb-12 md:mb-24 px-4 pl-16 md:px-4 overflow-visible",
                isEven ? "md:justify-start md:pl-[12%]" : "md:justify-end md:pr-[12%]"
            )}
        >
            {/* Axis Node Interaction */}
            <div className="absolute left-8 md:left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 z-30">
                <div className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_10px_#fbbf24] border border-black" />
                <motion.div
                    animate={{ scale: [1, 2, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-0 rounded-full bg-amber-400 blur-sm"
                />
            </div>

            <div
                className="relative group w-full max-w-[460px] cursor-pointer"
                onClick={() => onRelive(memory)}
            >
                {/* Organic Halo */}
                <div className="absolute -inset-10 bg-white/[0.01] blur-[100px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

                <div className="relative p-6 md:p-7 rounded-[2.5rem] bg-[#ffffff02] border border-white/[0.04] backdrop-blur-3xl hover:border-white/[0.12] hover:bg-white/[0.04] transition-all duration-1000 overflow-hidden shadow-2xl group/card">
                    {/* Glass Texture */}
                    <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-soft-light bg-[url('https://www.transparenttextures.com/patterns/p6.png')]" />

                    {/* Preview Media */}
                    {memory.preview_media && (
                        <div className="relative aspect-[16/10] rounded-[1.8rem] overflow-hidden mb-6 group-hover:shadow-[0_0_50px_rgba(255,255,255,0.05)] transition-all duration-1000">
                            <img
                                src={memory.preview_media.url}
                                alt={memory.title}
                                className="w-full h-full object-cover transition-transform duration-[3s] ease-out group-hover:scale-110 grayscale-[0.3] group-hover:grayscale-0"
                                loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#050510aa] via-transparent to-transparent" />
                        </div>
                    )}

                    <div className="flex items-center gap-3 mb-5">
                        <span className="text-2xl opacity-40 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700">{memory.mood?.icon}</span>
                        <div className="w-px h-3 bg-white/10" />
                        <span className="text-[9px] font-be uppercase tracking-[0.5em] text-white/20">{memory.mood?.name}</span>
                    </div>

                    <h3 className="text-xl md:text-2xl font-serif italic text-white/90 mb-4 tracking-tight leading-tight transition-colors duration-700 group-hover:text-white">
                        {memory.title}
                    </h3>

                    <p className="text-xs md:text-sm text-white/30 font-be leading-relaxed font-light italic mb-8 line-clamp-3 group-hover:text-white/50 transition-colors duration-700">
                        "{memory.excerpt}"
                    </p>

                    <div className="pt-6 border-t border-white/[0.04] flex justify-between items-center">
                        <div className="flex flex-col gap-0.5">
                            <span className="text-[8px] font-be text-white/20 tracking-[0.2em] uppercase">Recorded</span>
                            <span className="text-[9px] font-be text-white/40 tracking-widest flex items-center gap-2">
                                <Clock size={10} className="text-amber-200/40" />
                                {parseDate(memory.created_at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' })}
                                <span className="opacity-20">|</span>
                                {parseDate(memory.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Ho_Chi_Minh' })}
                            </span>
                        </div>

                        <div className="flex items-center gap-4">
                            {isCreator && (
                                <div className="flex items-center gap-2 mr-2">
                                    <button
                                        onClick={handleEdit}
                                        className="p-2 rounded-full bg-white/5 border border-white/10 text-white/40 hover:text-white transition-all"
                                    >
                                        <Edit2 size={12} />
                                    </button>
                                    <button
                                        onClick={handleDelete}
                                        className="p-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            )}
                            <button className="flex items-center gap-3 transition-all duration-700 group/btn">
                                <span className="text-[10px] uppercase tracking-[0.4em] text-white/20 group-hover/btn:text-amber-200 group-hover/btn:translate-x-[-4px] transition-all">Relive</span>
                                <div className="w-8 h-[1px] bg-white/10 group-hover/btn:w-12 group-hover/btn:bg-amber-200/50 transition-all" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

// --- 5. COMPONENT CHÍNH: MEMORY ARCHIVE ---
const MemoryArchive = () => {
    const [clusters, setClusters] = useState([]);
    const [timeline, setTimeline] = useState([]);
    const [moods, setMoods] = useState([]);
    const [context, setContext] = useState(null);
    const [activeMood, setActiveMood] = useState(null);
    const [currentYear, setCurrentYear] = useState(null);
    const [loading, setLoading] = useState(true);
    const [enteringMemory, setEnteringMemory] = useState(null);
    const { language } = useLanguage();
    const navigate = useNavigate();

    const handleRelive = (memory) => {
        setEnteringMemory(memory);
        setTimeout(() => {
            navigate(`/memory/${memory.id}`);
        }, 2500); // 2.5s cinematic portal
    };
    const [isTimelineCollapsed, setIsTimelineCollapsed] = useState(true);

    const containerRef = useRef(null);
    const { scrollYProgress } = useScroll({ target: containerRef });
    const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

    const axisHeight = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);
    const axisBrightness = useTransform(smoothProgress, [0, 0.5, 1], [0.2, 1, 0.2]);

    useEffect(() => {
        const fetchBaseData = async () => {
            try {
                const [timelineRes, moodsRes, entryRes] = await Promise.all([
                    api.get('/archive/timeline'),
                    api.get('/moods/galaxy'),
                    api.get('/archive/entry')
                ]);

                setTimeline(timelineRes.data);

                // Map moods with multi-language support preparation
                const mappedMoods = moodsRes.data.map(m => ({
                    id: m.id,
                    name: m.name,
                    name_vi: m.name_vi,
                    label: m.name, // Default label
                    icon: m.icon,
                    color: m.color_code
                }));
                // Assuming SysRepo.getMoods (via /moods/galaxy) returns name_vi now
                // Wait, getMoodGalaxy returns { ...m, memory_count }
                // So we just need to ensure backend returns name_vi in getMoodGalaxy too
                setMoods(mappedMoods);

                // Initial Load (Clusters)
                if (entryRes.data.highlight_cluster) {
                    setClusters([entryRes.data.highlight_cluster]);
                    setCurrentYear(entryRes.data.entry_year);

                    // Fetch initial context
                    const firstMemory = entryRes.data.highlight_cluster.memories[0];
                    if (firstMemory) {
                        const ctxRes = await api.get(`/archive/context?cursor=${firstMemory.created_at}`);
                        if (ctxRes.success) setContext(ctxRes.data);
                    }
                }
                setLoading(false);
            } catch (err) { console.error(err); setLoading(false); }
        };
        fetchBaseData();
    }, []);

    // Filter Logic
    const filterMemories = useCallback(async () => {
        setLoading(true);
        try {
            const endpoint = activeMood ? `/archive/clusters?mood_id=${activeMood}` : '/archive/clusters';
            const res = await api.get(endpoint);
            setClusters(res.data.clusters);
            setLoading(false);
        } catch (err) { console.error(err); setLoading(false); }
    }, [activeMood]);

    useEffect(() => {
        if (!loading || clusters.length === 0) filterMemories();
    }, [activeMood]);

    useEffect(() => {
        const handleRefresh = () => filterMemories();
        window.addEventListener('soul-post-created', handleRefresh);
        window.addEventListener('soul-post-updated', handleRefresh);
        return () => {
            window.removeEventListener('soul-post-created', handleRefresh);
            window.removeEventListener('soul-post-updated', handleRefresh);
        };
    }, [filterMemories]);

    return (
        <div ref={containerRef} className="relative min-h-[200vh] bg-[#050510] text-white selection:bg-amber-500/30 overflow-x-hidden">
            {/* ATMOSPHERIC LAYER (SƯƠNG MÙ VÀ NỀN) */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-0 left-0 w-full h-[120vh] bg-[radial-gradient(circle_at_20%_20%,_#1a153a_0%,_transparent_70%)] opacity-40 blur-[100px]" />
                <div className="absolute bottom-0 right-0 w-full h-[120vh] bg-[radial-gradient(circle_at_80%_80%,_#2e1065_0%,_transparent_70%)] opacity-30 blur-[100px]" />

                {/* Lưới hình học tâm linh (Sacred Grid) */}
                <div className="absolute inset-0 opacity-[0.03] sacred-grid pointer-events-none" />

                {/* Đốm sáng ngẫu nhiên */}
                <div className="absolute inset-0 stars-md opacity-20" />
            </div>

            <TimelineNavigator
                timeline={timeline}
                currentYear={currentYear}
                onYearClick={(year) => {
                    const el = document.getElementById(`cluster-${year}`);
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                isCollapsed={isTimelineCollapsed}
            />

            <AtmosphericHeader />

            <MoodFilter
                hideHeader
                moods={useMemo(() => moods.map(m => ({
                    ...m,
                    label: (language === 'vi' && m.name_vi) ? m.name_vi : m.name
                })), [moods, language])}
                activeMood={activeMood}
                onChange={setActiveMood}
            />

            {/* THE SACRED AXIS (TRỤC THỜI GIAN) */}
            <main className="relative z-10 w-full max-w-7xl mx-auto pb-[50vh]">
                {/* Main Axis Line */}
                <div className="absolute left-8 md:left-1/2 -translate-x-1/2 top-0 bottom-0 w-px">
                    <div className="h-full w-full bg-white/[0.05]" />
                    <motion.div
                        style={{ height: axisHeight, opacity: axisBrightness }}
                        className="absolute top-0 w-full bg-gradient-to-b from-amber-500/20 via-amber-400 to-transparent shadow-[0_0_20px_rgba(251,191,36,0.5)]"
                    />
                </div>

                <AnimatePresence mode="popLayout">
                    {loading ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="h-96 flex flex-col items-center justify-center gap-8"
                        >
                            <div className="w-12 h-12 border border-amber-200/20 border-t-amber-200 rounded-full animate-spin" />
                            <span className="text-[10px] uppercase tracking-[0.8em] text-white/10">Aligning timeline...</span>
                        </motion.div>
                    ) : (
                        <div className="space-y-32 md:space-y-48">
                            {clusters.map((cluster) => {
                                const year = cluster.period.split(', ')[1];
                                return (
                                    <motion.section
                                        key={cluster.period}
                                        id={`cluster-${year}`}
                                        className="relative"
                                        onViewportEnter={async () => {
                                            const yearInt = parseInt(year);
                                            if (currentYear !== yearInt) {
                                                setCurrentYear(yearInt);
                                                // Cập nhật bách cảnh (era context) khi đổi năm/mùa
                                                if (cluster.memories.length > 0) {
                                                    const res = await api.get(`/archive/context?cursor=${cluster.memories[0].created_at}`);
                                                    if (res.success) setContext(res.data);
                                                }
                                            }
                                        }}
                                        viewport={{ margin: "-45% 0px -45% 0px" }}
                                    >
                                        {/* Cluster Marker - Period Title */}
                                        <div className="flex items-center justify-center mb-12 md:mb-16 pointer-events-none">
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.8 }}
                                                whileInView={{ opacity: 1, scale: 1 }}
                                                className="px-6 py-2 md:px-10 md:py-4 rounded-full border border-white/[0.05] bg-black/80 backdrop-blur-[60px] shadow-2xl"
                                            >
                                                <span className="text-[9px] md:text-[11px] font-be uppercase tracking-[0.6em] md:tracking-[1em] text-amber-200/60 pl-[0.5em] md:pl-[1em]">
                                                    {cluster.period}
                                                </span>
                                            </motion.div>
                                        </div>

                                        <div className="relative pt-0 space-y-16 md:space-y-24">
                                            {cluster.memories.map((memory, mIdx) => (
                                                <MemoryFragmentCard
                                                    key={memory.id}
                                                    memory={memory}
                                                    index={mIdx}
                                                    currentLang={language}
                                                    onRefresh={filterMemories}
                                                    onRelive={handleRelive}
                                                />
                                            ))}
                                        </div>
                                    </motion.section>
                                );
                            })}
                        </div>
                    )}
                </AnimatePresence>
            </main>

            {/* SCROLL TO TOP */}
            <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="fixed left-8 bottom-12 w-14 h-14 rounded-full border border-white/10 flex items-center justify-center text-white/20 hover:text-white/80 hover:border-white/30 hover:bg-white/[0.02] transition-all group z-50 backdrop-blur-xl"
            >
                <ArrowUp size={20} className="group-hover:-translate-y-1 transition-transform" />
            </button>

            {/* AMBIENT CONTEXT INDICATOR */}
            <AnimatePresence>
                {context && (
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 30 }}
                        className="fixed right-24 bottom-12 z-50 hidden xl:flex items-center gap-6"
                    >
                        <div className="w-16 h-px bg-gradient-to-r from-transparent to-amber-500/30" />
                        <div className="text-right">
                            <div className="text-[10px] font-be uppercase tracking-[0.5em] text-white/20 mb-2">The Current Era</div>
                            <div className="text-3xl font-serif italic text-white/70 leading-none">{context.era_label}</div>
                            <div className="text-[9px] font-be tracking-[0.3em] text-amber-200/30 uppercase mt-2">{context.season_theme}</div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* CINEMATIC PORTAL OVERLAY */}
            <AnimatePresence>
                {enteringMemory && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-2xl"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-center px-6"
                        >
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                                className="mb-12 inline-block"
                            >
                                <Sparkles size={40} className="text-amber-200/20" />
                            </motion.div>

                            <h2 className="text-xl md:text-2xl font-serif italic text-white/90 mb-4 tracking-widest">
                                Đang đưa bạn vào miền ký ức...
                            </h2>
                            <p className="text-[10px] md:text-[12px] font-be uppercase tracking-[0.8em] text-amber-200/40">
                                {enteringMemory.title}
                            </p>

                            {/* Pulse line */}
                            <div className="mt-20 w-48 md:w-64 h-px bg-white/5 mx-auto relative overflow-hidden">
                                <motion.div
                                    initial={{ left: "-100%" }}
                                    animate={{ left: "100%" }}
                                    transition={{ duration: 2.5, ease: "easeInOut" }}
                                    className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-200/50 to-transparent w-full"
                                />
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MemoryArchive;
