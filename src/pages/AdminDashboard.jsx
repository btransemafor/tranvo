import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    PenTool, Settings, LogOut, Plus, X, Home,
    Sparkles, Eye, EyeOff, Save, Trash2, Image as ImageIcon,
    Video, Music, Upload, Tag, Bold, Italic, Underline,
    Code, Heading1, Heading2, Heading3, List, ListOrdered,
    Quote, Link as LinkIcon, Table, ChevronDown, Check,
    AlertCircle, Palette, Moon, Sun, Flame, CloudRain,
    Heart, Zap, Star, Clock, FileText, BarChart3,
    ArrowUpRight, Shield, Fingerprint
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

// ─── Visual Metadata for Moods ────────────────────────────
// We map these visuals to the database moods by name
const MOOD_VISUALS = {
    'Healing': { icon: Heart, color: 'text-emerald-400', bg: 'from-emerald-500/20 to-teal-500/20', border: 'border-emerald-500/30' },
    'Excited': { icon: Zap, color: 'text-amber-400', bg: 'from-amber-500/20 to-yellow-500/20', border: 'border-amber-500/30' },
    'Lonely': { icon: Moon, color: 'text-indigo-400', bg: 'from-indigo-500/20 to-purple-500/20', border: 'border-indigo-500/30' },
    'Peaceful': { icon: CloudRain, color: 'text-blue-400', bg: 'from-blue-500/20 to-cyan-500/20', border: 'border-blue-500/30' },
    'Love': { icon: Heart, color: 'text-rose-400', bg: 'from-rose-500/20 to-pink-500/20', border: 'border-rose-500/30' },
    'Nostalgic': { icon: Clock, color: 'text-orange-400', bg: 'from-orange-500/20 to-red-500/20', border: 'border-orange-500/30' },
    // Fallback
    'default': { icon: Sparkles, color: 'text-purple-400', bg: 'from-purple-500/20 to-indigo-500/20', border: 'border-purple-500/30' }
};

const DISPLAY_STYLES = ['dreamy', 'cinematic', 'minimal', 'vibrant'];

// ─── Utilities ─────────────────────────────────────────────
const StepIndicator = ({ currentStep, totalSteps }) => (
    <div className="flex items-center gap-1.5 justify-center mb-10">
        {[...Array(totalSteps)].map((_, i) => (
            <React.Fragment key={i}>
                <div className={`w-1.5 h-1.5 rounded-full transition-all duration-700 ${i + 1 === currentStep ? 'bg-purple-400 scale-150 shadow-[0_0_12px_rgba(167,139,250,0.8)]' :
                        i + 1 < currentStep ? 'bg-purple-500/40' : 'bg-white/10'
                    }`} />
                {i < totalSteps - 1 && (
                    <div className={`w-4 h-[1px] transition-all duration-700 ${i + 1 < currentStep ? 'bg-purple-500/30' : 'bg-white/5'
                        }`} />
                )}
            </React.Fragment>
        ))}
    </div>
);

// ═══════════════════════════════════════════════════════════
// ██ POST COMPOSER (FIXED IDS) ████████████████████████████
// ═══════════════════════════════════════════════════════════
const PostComposer = ({ onSuccess }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        title: '',
        caption: '',
        mood_id: null, // Should be integer
        display_style: 'dreamy',
        background_effect: 'stars',
        tags: [],
        categories: [], // Array of integer IDs
    });
    const [tagInput, setTagInput] = useState('');
    const [availableCategories, setAvailableCategories] = useState([]);
    const [availableMoods, setAvailableMoods] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [mediaList, setMediaList] = useState([]);
    const [uploadingMedia, setUploadingMedia] = useState(false);

    const fileInputRef = useRef(null);
    const textareaRef = useRef(null);

    useEffect(() => {
        const fetchMeta = async () => {
            try {
                const [catRes, moodRes] = await Promise.all([
                    api.get('/categories'),
                    api.get('/moods')
                ]);
                if (catRes.success) setAvailableCategories(catRes.data);
                if (moodRes.success) setAvailableMoods(moodRes.data);
            } catch (err) {
                console.error('Meta fetch failed', err);
            }
        };
        fetchMeta();
    }, []);

    const nextStep = () => {
        if (step === 1 && !formData.title) return;
        if (step === 2 && !formData.caption) return;
        setStep(s => Math.min(s + 1, 3));
    };
    const prevStep = () => setStep(s => Math.max(s - 1, 1));

    const insertMarkdown = (before, after = '') => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        const start = textarea.selectionStart;
        const text = formData.caption;
        const selectedText = text.substring(start, textarea.selectionEnd);
        const newText = text.substring(0, start) + before + selectedText + after + text.substring(textarea.selectionEnd);
        setFormData(prev => ({ ...prev, caption: newText }));
    };

    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;
        setUploadingMedia(true);
        setError('');
        try {
            for (const file of files) {
                const uploadData = new FormData();
                uploadData.append('file', file);
                const res = await api.upload('/media/upload', uploadData);
                if (res.success) {
                    setMediaList(prev => [...prev, {
                        id: res.data.media_id,
                        url: res.data.file_url,
                        type: file.type.split('/')[0],
                        caption: ''
                    }]);
                }
            }
        } catch (err) {
            setError('Visual projection failed.');
        } finally {
            setUploadingMedia(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const toggleCategory = (id) => {
        setFormData(prev => ({
            ...prev,
            categories: prev.categories.includes(id)
                ? prev.categories.filter(c => c !== id)
                : [...prev.categories, id]
        }));
    };

    const addTag = (e) => {
        if (e.key === 'Enter' && tagInput.trim()) {
            e.preventDefault();
            const tag = tagInput.trim();
            if (!formData.tags.includes(tag)) {
                setFormData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
            }
            setTagInput('');
        }
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        setError('');
        try {
            // Mapping media types to integer IDs as per repo logic
            const typeMapping = { image: 1, video: 2, audio: 3 };
            const postRes = await api.post('/posts', {
                ...formData,
                types: [...new Set(mediaList.map(m => typeMapping[m.type] || 1))]
            });

            if (postRes.success) {
                const postId = postRes.data.id;
                for (let i = 0; i < mediaList.length; i++) {
                    await api.post(`/posts/${postId}/media`, {
                        media_id: mediaList[i].id,
                        display_order: i + 1,
                        caption: mediaList[i].caption
                    });
                }
                setSuccess('Memory Crystallized ✨');
                setTimeout(() => {
                    resetForm();
                    if (onSuccess) onSuccess();
                }, 2000);
            }
        } catch (err) {
            setError(err.message || 'Reality rejected this fragment.');
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setFormData({
            title: '', caption: '', mood_id: null,
            display_style: 'dreamy', background_effect: 'stars', tags: [], categories: []
        });
        setMediaList([]);
        setStep(1);
        setError('');
        setSuccess('');
    };

    const formatActions = [
        { icon: Bold, label: 'B', action: () => insertMarkdown('**', '**') },
        { icon: Italic, label: 'I', action: () => insertMarkdown('*', '*') },
        { icon: Heading2, label: 'H', action: () => insertMarkdown('## ', '') },
    ];

    return (
        <div className="relative">
            <StepIndicator currentStep={step} totalSteps={3} />

            <AnimatePresence mode="wait">
                {step === 1 && (
                    <motion.div
                        key="step1"
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        className="space-y-12"
                    >
                        <div className="space-y-4 text-center">
                            <label className="text-[10px] text-purple-300/40 uppercase tracking-[0.4em] block font-medium">The Seed of Identity</label>
                            <input
                                placeholder="Ancient Echoes..."
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full bg-transparent border-b border-white/5 py-4 text-3xl md:text-5xl font-light text-center text-white placeholder-white/[0.05] focus:outline-none focus:border-purple-500/30 transition-all duration-1000"
                                style={{ fontFamily: "'Playfair Display', serif" }}
                                autoFocus
                            />
                        </div>

                        <div className="space-y-6 max-w-lg mx-auto">
                            <label className="text-[9px] text-white/20 uppercase tracking-[0.3em] block text-center">In which realm shall it bloom?</label>
                            <div className="flex flex-wrap justify-center gap-3">
                                {availableCategories.map(cat => (
                                    <button
                                        key={cat.id}
                                        onClick={() => toggleCategory(cat.id)}
                                        className={`px-6 py-3 rounded-2xl text-[10px] tracking-[0.2em] uppercase transition-all duration-700 border ${formData.categories.includes(cat.id)
                                                ? 'bg-purple-500/10 border-purple-500/40 text-purple-200'
                                                : 'bg-white/[0.02] border-white/[0.04] text-white/20 hover:text-white/40'
                                            }`}
                                    >
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-center pt-10">
                            <button onClick={nextStep} disabled={!formData.title} className="px-12 py-5 rounded-full bg-white/5 border border-white/10 text-[10px] text-purple-200 tracking-[0.3em] uppercase transition-all disabled:opacity-20 flex items-center gap-4 group">
                                Next Phase <ArrowUpRight size={14} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                            </button>
                        </div>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                        className="space-y-8"
                    >
                        <div className="space-y-5">
                            <div className="flex items-center justify-between px-2">
                                <label className="text-[10px] text-white/20 uppercase tracking-[0.3em]">The Reflection</label>
                                <div className="flex bg-white/[0.03] rounded-lg p-1">
                                    {formatActions.map((action, i) => (
                                        <button key={i} onClick={action.action} className="p-2 px-3 hover:bg-white/5 rounded-md text-white/20 hover:text-white/60 transition-all text-xs font-serif font-bold">{action.label}</button>
                                    ))}
                                </div>
                            </div>
                            <textarea
                                ref={textareaRef}
                                value={formData.caption}
                                onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                                placeholder="Pour your soul into these lines..."
                                rows={8}
                                className="w-full bg-white/[0.02] border border-white/[0.04] rounded-3xl p-8 text-lg font-light text-white/70 placeholder-white/[0.04] focus:outline-none focus:border-purple-500/20 transition-all duration-700 resize-none leading-relaxed"
                            />
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-center justify-between px-2">
                                <label className="text-[10px] text-white/20 uppercase tracking-[0.3em]">Portal Media</label>
                                <button onClick={() => fileInputRef.current?.click()} className="px-5 py-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[9px] tracking-[0.2em] uppercase hover:bg-purple-500/20 transition-all">
                                    {uploadingMedia ? 'Projecting...' : 'Add Echo'}
                                </button>
                                <input ref={fileInputRef} type="file" multiple onChange={handleFileUpload} className="hidden" accept="image/*,video/*,audio/*" />
                            </div>
                            <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
                                {mediaList.map(m => (
                                    <div key={m.id} className="relative aspect-square rounded-2xl overflow-hidden border border-white/5 bg-white/[0.02] group">
                                        {m.type === 'image' && <img src={m.url} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt="" />}
                                        <button onClick={() => setMediaList(prev => prev.filter(x => x.id !== m.id))} className="absolute top-2 right-2 p-1.5 bg-red-500/40 rounded-lg text-white opacity-0 group-hover:opacity-100 transition-all"><X size={12} /></button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-4 pt-10">
                            <button onClick={prevStep} className="px-8 py-5 text-[10px] text-white/20 hover:text-white/60 uppercase tracking-[0.3em]">Previous</button>
                            <button onClick={nextStep} disabled={!formData.caption} className="flex-1 px-10 py-5 bg-white/5 border border-white/10 rounded-3xl text-[10px] text-white tracking-[0.3em] uppercase transition-all disabled:opacity-20">Finalize Vibe</button>
                        </div>
                    </motion.div>
                )}

                {step === 3 && (
                    <motion.div
                        key="step3"
                        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                        className="space-y-12"
                    >
                        <div className="space-y-6">
                            <label className="text-[10px] text-white/20 uppercase tracking-[0.4em] block text-center">Emotional Hue</label>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                                {availableMoods.map(mood => {
                                    const visual = MOOD_VISUALS[mood.name] || MOOD_VISUALS['default'];
                                    return (
                                        <button
                                            key={mood.id}
                                            onClick={() => setFormData({ ...formData, mood_id: mood.id })}
                                            className={`p-5 rounded-3xl border transition-all duration-700 flex flex-col items-center gap-3 ${formData.mood_id === mood.id
                                                    ? `bg-gradient-to-br ${visual.bg} ${visual.border} scale-105 shadow-2xl`
                                                    : 'bg-white/[0.01] border-white/[0.02] opacity-30 grayscale hover:grayscale-0 hover:opacity-100'
                                                }`}
                                        >
                                            <visual.icon className={visual.color} size={24} />
                                            <span className="text-[9px] tracking-[0.1em] uppercase text-white/40">{mood.name}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-5">
                                <label className="text-[10px] text-white/20 uppercase tracking-[0.4em] block">Display Format</label>
                                <div className="flex flex-wrap gap-2">
                                    {DISPLAY_STYLES.map(s => (
                                        <button key={s} onClick={() => setFormData({ ...formData, display_style: s })} className={`px-5 py-3 rounded-2xl text-[10px] tracking-widest uppercase border transition-all duration-700 ${formData.display_style === s ? 'bg-purple-500/10 border-purple-500/30 text-purple-200' : 'bg-white/5 border-transparent text-white/20'}`}>{s}</button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-5">
                                <label className="text-[10px] text-white/20 uppercase tracking-[0.4em] block">Neural Tags</label>
                                <div className="space-y-4">
                                    <input
                                        placeholder="Add tag and press Enter..."
                                        value={tagInput}
                                        onChange={e => setTagInput(e.target.value)}
                                        onKeyDown={addTag}
                                        className="w-full bg-white/[0.02] border border-white/10 rounded-2xl px-5 py-4 text-[10px] text-white tracking-widest focus:outline-none focus:border-purple-500/20 transition-all font-mono"
                                    />
                                    <div className="flex flex-wrap gap-2">
                                        {formData.tags.map(t => (
                                            <span key={t} className="px-3 py-1.5 bg-white/5 border border-white/[0.03] rounded-lg text-[9px] text-white/40 flex items-center gap-2">#{t} <button onClick={() => setFormData(p => ({ ...p, tags: p.tags.filter(x => x !== t) }))}><X size={10} /></button></span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6 pt-10">
                            {error && <div className="text-red-400 text-[10px] tracking-[0.2em] uppercase text-center">{error}</div>}
                            {success && <div className="text-emerald-400 text-[10px] tracking-[0.2em] uppercase text-center font-bold animate-pulse">{success}</div>}

                            <div className="flex flex-col md:flex-row gap-4 max-w-2xl mx-auto">
                                <button onClick={prevStep} className="px-10 py-5 text-[10px] text-white/20 hover:text-white uppercase tracking-[0.3em]">Back</button>
                                <motion.button
                                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                    onClick={handleSubmit}
                                    disabled={isSubmitting || !formData.mood_id}
                                    className="flex-1 px-10 py-6 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 bg-[length:200%_auto] hover:bg-right transition-all duration-1000 rounded-[2.5rem] shadow-2xl disabled:opacity-30 flex items-center justify-center gap-6"
                                >
                                    {isSubmitting ? <><div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /><span className="text-[11px] text-white tracking-[0.4em] font-medium uppercase">Merging...</span></> : <><Fingerprint size={24} className="text-white/80" /><span className="text-[11px] text-white tracking-[0.5em] font-bold uppercase">Crystallize Identity</span></>}
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// ═══════════════════════════════════════════════════════════
// ██ MAIN ADMIN DASHBOARD ██████████████████████████████████
// ═══════════════════════════════════════════════════════════
export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('compose');
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const navItems = [
        { id: 'compose', label: 'Compose', icon: PenTool },
        { id: 'settings', label: 'System', icon: Settings },
    ];

    return (
        <div className="min-h-screen bg-[#030308] text-white flex flex-col md:flex-row overflow-hidden relative">
            <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
                <div className="absolute top-[-20%] right-[-10%] w-[80%] h-[80%] bg-purple-600/[0.04] blur-[180px] rounded-full animate-pulse-slow" />
                <div className="absolute bottom-[-20%] left-[-10%] w-[70%] h-[70%] bg-indigo-600/[0.04] blur-[150px] rounded-full animate-pulse-slow" style={{ animationDelay: '3s' }} />
            </div>

            <aside className="hidden md:flex flex-col w-[320px] border-r border-white/[0.03] bg-[#050510]/40 backdrop-blur-3xl z-30">
                <div className="p-10">
                    <div className="flex items-center gap-5 mb-14">
                        <div className="w-12 h-12 rounded-3xl bg-gradient-to-br from-purple-600/30 to-indigo-600/30 border border-purple-500/20 flex items-center justify-center shadow-2xl">
                            <Sparkles size={20} className="text-purple-300" />
                        </div>
                        <div>
                            <h1 className="text-lg font-light tracking-[0.3em] uppercase text-white/80" style={{ fontFamily: "'Cinzel', serif" }}>Architect</h1>
                            <div className="text-[9px] text-emerald-400 font-mono flex items-center gap-2 mt-2 tracking-widest">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                                REALITY SYNC
                            </div>
                        </div>
                    </div>
                    <nav className="space-y-4">
                        {navItems.map(item => (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`w-full flex items-center gap-5 px-6 py-5 rounded-3xl transition-all duration-1000 ${activeTab === item.id ? 'bg-purple-500/10 text-purple-200 border border-purple-500/20' : 'text-white/10 hover:text-white/40 hover:bg-white/[0.01]'}`}
                            >
                                <item.icon size={20} className={activeTab === item.id ? 'text-purple-400' : 'opacity-30'} />
                                <span className="text-[11px] tracking-[0.25em] uppercase font-medium">{item.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>
                <div className="mt-auto p-10 border-t border-white/[0.03]">
                    <button onClick={handleLogout} className="w-full flex items-center gap-5 px-6 py-5 rounded-3xl text-white/10 hover:text-red-400 transition-all font-light tracking-widest uppercase text-[10px]">
                        <LogOut size={18} /> Disconnect
                    </button>
                </div>
            </aside>

            <div className="flex-1 flex flex-col h-screen overflow-hidden z-10">
                <header className="md:hidden flex items-center justify-between p-8 bg-transparent z-40">
                    <div className="flex items-center gap-4">
                        <Sparkles size={16} className="text-purple-400" />
                        <h1 className="text-[11px] font-light tracking-[0.4em] uppercase text-white/80" style={{ fontFamily: "'Cinzel', serif" }}>Architect</h1>
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto no-scrollbar pb-32 md:pb-0">
                    <div className="max-w-4xl mx-auto px-8 py-4 md:p-20">
                        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
                            <div className="mb-16 md:mb-24 text-center md:text-left">
                                <h2 className="text-5xl md:text-7xl font-light text-white tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                                    {activeTab === 'compose' ? 'Crystallize Thought' : 'Neural Core'}
                                </h2>
                                <p className="text-[11px] text-white/20 mt-6 tracking-[0.4em] uppercase font-light leading-relaxed max-w-lg mx-auto md:mx-0">
                                    {activeTab === 'compose' ? 'Projecting fragments into the eternal void' : 'Configuring security and visual pathways'}
                                </p>
                            </div>
                            <AnimatePresence mode="wait">
                                {activeTab === 'compose' ? <PostComposer onSuccess={() => { }} /> : <SystemSettings />}
                            </AnimatePresence>
                        </motion.div>
                    </div>
                </main>
            </div>

            <nav className="md:hidden fixed bottom-10 left-1/2 -translate-x-1/2 w-[90%] bg-black/40 backdrop-blur-2xl border border-white/10 rounded-[3rem] p-2 flex items-center justify-around z-50">
                {navItems.map(item => (
                    <button key={item.id} onClick={() => setActiveTab(item.id)} className={`flex-1 flex flex-col items-center py-5 rounded-[2.5rem] transition-all ${activeTab === item.id ? 'bg-white/10 text-purple-300' : 'text-white/20'}`}>
                        <item.icon size={22} />
                        <span className="text-[9px] mt-2.5 tracking-[0.2em] uppercase font-bold">{item.label}</span>
                    </button>
                ))}
                <a href="/" target="_blank" className="flex-1 flex flex-col items-center py-5 text-white/20"><Home size={22} /><span className="text-[9px] mt-2.5 tracking-[0.2em] uppercase font-bold text-center">Portal</span></a>
            </nav>
        </div>
    );
}

const SystemSettings = () => {
    const { changePassword } = useAuth();
    const [cpData, setCpData] = useState({ current: '', next: '', confirm: '' });
    const [status, setStatus] = useState({ type: '', msg: '' });
    const [isChanging, setIsChanging] = useState(false);

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setIsChanging(true);
        setStatus({ type: '', msg: '' });
        try {
            const result = await changePassword(cpData.current, cpData.next, cpData.confirm);
            if (result.success) {
                setStatus({ type: 'success', msg: result.message });
                setCpData({ current: '', next: '', confirm: '' });
            } else {
                setStatus({ type: 'error', msg: result.message });
            }
        } catch (e) {
            setStatus({ type: 'error', msg: 'Handshake failed.' });
        }
        setIsChanging(false);
    };

    return (
        <div className="max-w-xl mx-auto md:mx-0 space-y-20">
            <section className="space-y-10">
                <div className="flex items-center gap-4 text-purple-300/60 justify-center md:justify-start">
                    <Shield size={20} />
                    <h3 className="text-[12px] tracking-[0.5em] uppercase font-light">Security Protocols</h3>
                </div>
                <form onSubmit={handlePasswordChange} className="space-y-6">
                    <input type="password" placeholder="Ancient Password" value={cpData.current} onChange={e => setCpData({ ...cpData, current: e.target.value })} className="w-full bg-white/[0.01] border border-white/5 rounded-3xl px-8 py-5 text-sm md:text-left text-white placeholder-white/[0.04] focus:outline-none focus:border-purple-500/20 transition-all font-light" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="password" placeholder="New Secret" value={cpData.next} onChange={e => setCpData({ ...cpData, next: e.target.value })} className="w-full bg-white/[0.01] border border-white/5 rounded-3xl px-8 py-5 text-sm md:text-left text-white placeholder-white/[0.04] focus:outline-none focus:border-purple-500/20 transition-all font-light" />
                        <input type="password" placeholder="Confirm Secret" value={cpData.confirm} onChange={e => setCpData({ ...cpData, confirm: e.target.value })} className="w-full bg-white/[0.01] border border-white/5 rounded-3xl px-8 py-5 text-sm md:text-left text-white placeholder-white/[0.04] focus:outline-none focus:border-purple-500/20 transition-all font-light" />
                    </div>
                    {status.msg && <div className={`text-[10px] tracking-[0.3em] font-light uppercase p-6 rounded-[2rem] border ${status.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>{status.msg}</div>}
                    <button type="submit" disabled={isChanging || !cpData.current} className="w-full py-6 bg-white/[0.02] border border-white/10 rounded-[2.5rem] text-[11px] tracking-[0.4em] uppercase hover:bg-white/5 transition-all text-white/60">
                        {isChanging ? 'Rewriting Reality...' : 'Update Gateway'}
                    </button>
                </form>
            </section>
        </div>
    );
};
