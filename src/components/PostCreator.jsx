import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, Plus, Image as ImageIcon, Video, Music, Trash2, Upload, Sparkles,
    Tag, Layers, Palette, CheckCircle2, AlertCircle, ChevronRight, ChevronLeft,
    Bold, Italic, Underline, List, ListOrdered, Link as LinkIcon, Code,
    Table, Quote, Eye, EyeOff, Type, Heading1, Heading2, Heading3, Star
} from 'lucide-react';
import api from '../services/api';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { cn } from '../lib/utils';

// Markdown Preview Component
const MarkdownPreview = ({ content, className = "" }) => {
    return (
        <div className={cn("prose prose-invert max-w-none font-be font-light selection:bg-purple-500/20", className)}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkBreaks]}
                components={{
                    h1: ({ children }) => <h1 className="text-3xl font-fraunces text-white mt-10 mb-5 border-b border-white/5 pb-4">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-2xl font-fraunces text-white/90 mt-8 mb-4">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-xl font-fraunces text-white/80 mt-6 mb-3">{children}</h3>,
                    p: ({ children }) => <p className="mb-6 leading-relaxed text-white/70">{children}</p>,
                    strong: ({ children }) => <strong className="font-bold text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]">{children}</strong>,
                    em: ({ children }) => <em className="italic text-purple-200/80">{children}</em>,
                    ul: ({ children }) => <ul className="list-disc pl-6 space-y-2 mb-6 text-white/60">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal pl-6 space-y-2 mb-6 text-white/60">{children}</ol>,
                    li: ({ children }) => <li className="pl-2 marker:text-purple-500/50">{children}</li>,
                    blockquote: ({ children }) => (
                        <blockquote className="border-l-4 border-purple-500/30 pl-6 py-4 my-8 italic text-white/60 bg-white/[0.02] rounded-r-2xl font-garamond text-lg">
                            {children}
                        </blockquote>
                    ),
                    code: ({ children }) => <code className="px-1.5 py-0.5 bg-purple-500/10 text-purple-300 rounded font-mono text-sm border border-purple-500/20">{children}</code>,
                    a: ({ children, href }) => <a href={href} className="text-purple-400 hover:text-purple-300 underline decoration-purple-500/30 underline-offset-4 transition-colors" target="_blank" rel="noopener noreferrer">{children}</a>,
                    table: ({ children }) => (
                        <div className="overflow-x-auto my-8 rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-sm shadow-xl">
                            <table className="w-full border-collapse text-sm">{children}</table>
                        </div>
                    ),
                    thead: ({ children }) => <thead className="bg-white/[0.03] text-white/90 font-be uppercase tracking-widest text-[10px]">{children}</thead>,
                    th: ({ children }) => <th className="px-6 py-4 text-left border-b border-white/10 font-medium font-fraunces">{children}</th>,
                    td: ({ children }) => <td className="px-6 py-4 border-b border-white/[0.05] text-white/60 font-light">{children}</td>,
                    tr: ({ children }) => <tr className="hover:bg-white/[0.02] transition-colors">{children}</tr>
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
};

// Full Preview Modal
const FullPreviewModal = ({ isOpen, onClose, formData, mediaList, moods }) => {
    if (!isOpen) return null;

    const selectedMood = moods.find(m => m.id === formData.mood_id);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-[#0f0f1e] to-[#1a1a2e] rounded-3xl border border-white/10 shadow-2xl"
            >
                {/* Header */}
                <div className="sticky top-0 z-10 bg-[#0a0a14]/95 backdrop-blur-xl border-b border-white/10 p-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Eye className="text-purple-400" size={20} />
                        <h2 className="text-lg font-fraunces text-white">Full Preview</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/5 rounded-full transition-all"
                    >
                        <X className="text-white/60" size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-8 space-y-8">
                    {/* Title */}
                    <div className="space-y-2">
                        <h1 className="text-5xl font-fraunces text-white leading-tight">
                            {formData.title || 'Untitled Fragment'}
                        </h1>
                        {selectedMood && (
                            <div className="flex items-center gap-2 text-sm">
                                <selectedMood.icon className={selectedMood.color} size={16} />
                                <span className="text-white/60 uppercase tracking-widest text-xs font-be">
                                    {selectedMood.label}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Media Gallery */}
                    {mediaList.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {mediaList.map((media) => (
                                <div
                                    key={media.id}
                                    className="aspect-square rounded-2xl bg-white/5 border border-white/10 overflow-hidden"
                                >
                                    {media.type === 'image' && (
                                        <img src={media.url} className="w-full h-full object-cover" alt="" />
                                    )}
                                    {media.type === 'video' && (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <Video size={32} className="text-blue-400" />
                                        </div>
                                    )}
                                    {media.type === 'audio' && (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <Music size={32} className="text-emerald-400" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Caption with Markdown */}
                    <div className="bg-white/5 rounded-3xl p-8 border border-white/10">
                        <MarkdownPreview content={formData.caption} />
                    </div>

                    {/* Tags */}
                    {formData.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {formData.tags.map(tag => (
                                <span
                                    key={tag}
                                    className="px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full text-xs text-purple-300"
                                >
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Metadata */}
                    <div className="flex items-center gap-6 text-xs text-white/40 font-be uppercase tracking-widest">
                        <div>Style: {formData.display_style}</div>
                        <div>Effect: {formData.background_effect}</div>
                        {mediaList.length > 0 && <div>{mediaList.length} Media</div>}
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

const PostCreator = ({ isOpen, onClose, onRefresh, moods, editData = null }) => {
    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [uploadingMedia, setUploadingMedia] = useState(false);
    const [error, setError] = useState('');
    const [categories, setCategories] = useState([]);
    const [allExistingTags, setAllExistingTags] = useState([]);
    const [showPreview, setShowPreview] = useState(false);
    const [showFullPreview, setShowFullPreview] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        caption: '',
        mood_id: '',
        display_style: 'dreamy',
        background_effect: 'stars',
        categories: [],
        tags: [],
        auto_pilot: true,
        is_featured: false
    });

    const [mediaList, setMediaList] = useState([]);
    const [tagInput, setTagInput] = useState('');
    const fileInputRef = useRef(null);
    const textareaRef = useRef(null);

    useEffect(() => {
        if (editData) {
            setFormData({
                title: editData.title || '',
                caption: editData.caption || '',
                mood_id: editData.mood?.id || moods[1]?.id || '',
                display_style: editData.display_style || 'dreamy',
                background_effect: editData.background_effect || 'stars',
                categories: editData.categories_raw || [], // Need to ensure raw IDs are provided or fetched
                tags: editData.tags || [],
                auto_pilot: false, // Turn off auto-pilot for edits to preserve roles
                is_featured: editData.isFeatured || false
            });
            setMediaList(editData.media?.map(m => ({
                id: m.id,
                url: m.url,
                type: m.type,
                name: m.name || 'Existing Media',
                caption: m.caption || '',
                isExisting: true
            })) || []);
            setStep(1);
        } else {
            if (moods?.length > 1 && !formData.mood_id) {
                setFormData(prev => ({ ...prev, mood_id: moods[1].id }));
            }
        }
        fetchCategories();
        fetchTags();
    }, [moods, editData]);

    const fetchTags = async () => {
        try {
            const res = await api.get('/tags');
            if (res.success) setAllExistingTags(res.data);
        } catch (err) {
            console.error("Tags failed:", err);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories');
            if (res.success) setCategories(res.data);
        } catch (err) {
            console.error("Categories failed:", err);
        }
    };

    // Markdown formatting helpers
    const insertMarkdown = (before, after = '') => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = formData.caption;
        const selectedText = text.substring(start, end);

        const newText = text.substring(0, start) + before + selectedText + after + text.substring(end);

        setFormData(prev => ({ ...prev, caption: newText }));

        // Set cursor position
        setTimeout(() => {
            textarea.focus();
            const newPosition = start + before.length + selectedText.length;
            textarea.setSelectionRange(newPosition, newPosition);
        }, 0);
    };

    const formatActions = [
        { icon: Bold, label: 'Bold', action: () => insertMarkdown('**', '**') },
        { icon: Italic, label: 'Italic', action: () => insertMarkdown('*', '*') },
        { icon: Underline, label: 'Underline', action: () => insertMarkdown('__', '__') },
        { icon: Code, label: 'Code', action: () => insertMarkdown('`', '`') },
        { icon: Heading1, label: 'H1', action: () => insertMarkdown('# ', '') },
        { icon: Heading2, label: 'H2', action: () => insertMarkdown('## ', '') },
        { icon: Heading3, label: 'H3', action: () => insertMarkdown('### ', '') },
        { icon: List, label: 'List', action: () => insertMarkdown('* ', '') },
        { icon: ListOrdered, label: 'Ordered', action: () => insertMarkdown('1. ', '') },
        { icon: Quote, label: 'Quote', action: () => insertMarkdown('> ', '') },
        { icon: LinkIcon, label: 'Link', action: () => insertMarkdown('[', '](url)') },
        { icon: Table, label: 'Table', action: () => insertMarkdown('\n| Column 1 | Column 2 |\n|----------|----------|\n| Data 1   | Data 2   |\n', '') },
    ];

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
                        name: file.name,
                        caption: ''
                    }]);
                }
            }
        } catch (err) {
            setError('Media upload failed. Please try again.');
        } finally {
            setUploadingMedia(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const removeMedia = (id) => {
        setMediaList(prev => prev.filter(m => m.id !== id));
    };

    const addTag = (e) => {
        if (e.key === 'Enter' && tagInput.trim()) {
            e.preventDefault();
            const normalizedInput = tagInput.trim();
            const isDuplicate = formData.tags.some(t => t.toLowerCase() === normalizedInput.toLowerCase());

            if (!isDuplicate) {
                setFormData(prev => ({
                    ...prev,
                    tags: [...prev.tags, normalizedInput]
                }));
            }
            setTagInput('');
        }
    };

    const removeTag = (tagToRemove) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.filter(t => t !== tagToRemove)
        }));
    };

    const toggleCategory = (catId) => {
        setFormData(prev => ({
            ...prev,
            categories: prev.categories.includes(catId)
                ? prev.categories.filter(id => id !== catId)
                : [...prev.categories, catId]
        }));
    };

    const handleSubmit = async () => {
        if (!formData.title || !formData.caption) {
            setError('Title and content are required essence.');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            let postRes;
            if (editData) {
                postRes = await api.put(`/posts/${editData.id}`, {
                    ...formData,
                    types: [...new Set(mediaList.map(m =>
                        m.type === 'image' ? 1 : m.type === 'audio' ? 3 : 2
                    ))]
                });
            } else {
                postRes = await api.post('/posts', {
                    ...formData,
                    types: [...new Set(mediaList.map(m =>
                        m.type === 'image' ? 1 : m.type === 'audio' ? 3 : 2
                    ))]
                });
            }

            if (postRes.success) {
                const postId = editData ? editData.id : postRes.data.id;

                // Handle media attachments for new media
                const newMedia = mediaList.filter(m => !m.isExisting);

                // Detach media that were removed
                if (editData) {
                    const removedMedia = editData.media?.filter(em => !mediaList.find(m => m.id === em.id)) || [];
                    for (const rm of removedMedia) {
                        try {
                            await api.delete(`/posts/${postId}/media/${rm.id}`);
                        } catch (err) { console.error("Detach failed:", err); }
                    }
                }

                // For simplified editing, we might want to re-attach or update roles.
                // But let's focus on newly uploaded media first.
                for (let i = 0; i < newMedia.length; i++) {
                    const media = newMedia[i];
                    let role = null;

                    if (formData.auto_pilot) {
                        // Simple auto-pilot for new media even in edit mode if enabled
                        // though usually users want manual control in edit
                    }

                    await api.post(`/posts/${postId}/media`, {
                        media_id: media.id,
                        display_order: mediaList.indexOf(media) + 1,
                        caption: media.caption,
                        role: role
                    });
                }

                if (onRefresh) onRefresh();
                onClose();
                resetForm();
                window.dispatchEvent(new CustomEvent(editData ? 'soul-post-updated' : 'soul-post-created'));
            }
        } catch (err) {
            setError(err.message || 'The universe rejected this fragment.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setStep(1);
        setFormData({
            title: '',
            caption: '',
            mood_id: moods[1]?.id || '',
            display_style: 'dreamy',
            background_effect: 'stars',
            categories: [],
            tags: [],
            auto_pilot: true,
            is_featured: false
        });
        setMediaList([]);
        setTagInput('');
        setShowPreview(false);
    };

    if (!isOpen) return null;

    const steps = [
        { title: 'The Essence', icon: Sparkles },
        { title: 'The Atmosphere', icon: Palette },
        { title: 'The Content', icon: Layers }
    ];

    return (
        <>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[200] flex items-center justify-center p-0 md:p-4 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 1, opacity: 0, y: 100 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 1, opacity: 0, y: 100 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full h-full md:h-auto max-w-6xl md:max-h-[95vh] overflow-hidden bg-gradient-to-br from-[#0f0f1e] to-[#1a1a2e] rounded-none md:rounded-3xl border-0 md:border border-white/10 shadow-2xl flex flex-col relative"
                >
                    {/* Decorative Blur */}
                    <div className="absolute top-0 right-0 w-64 h-64 md:w-96 md:h-96 bg-purple-500/10 rounded-full blur-[80px] md:blur-[120px] pointer-events-none" />

                    {/* Header */}
                    <div className="relative z-10 py-3 px-6 md:py-4 border-b border-white/5 bg-[#0a0a14]/50 backdrop-blur-xl">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <h2 className="text-sm md:text-xl font-fraunces text-white flex items-center gap-2">
                                    <Sparkles className="text-purple-400" size={18} />
                                    Studio Architect
                                </h2>
                                <div className="h-4 w-px bg-white/10 hidden md:block" />
                                <p className="hidden md:block text-[10px] text-white/40 font-be tracking-widest uppercase">
                                    Crafting New Soul Fragments
                                </p>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-0.5 md:p-2 hover:bg-white/10 rounded-full transition-all group"
                            >
                                <X className="text-white/60 group-hover:text-white transition-colors" size={16} md:size={24} />
                            </button>
                        </div>
                    </div>

                    {/* Step Progress */}
                    <div className="relative z-10 px-6 py-4 md:px-12 md:py-5 bg-white/[0.01] border-b border-white/5">
                        <div className="flex items-center justify-between max-w-xl mx-auto relative">
                            {/* Connector Line behind steps */}
                            <div className="absolute top-5 left-10 right-10 h-[1px] bg-white/5 -z-10" />

                            {steps.map((s, i) => (
                                <div key={i} className="flex flex-col items-center gap-2 relative z-10 w-24">
                                    <motion.div
                                        animate={step === i + 1 ? { scale: [1, 1.05, 1], boxShadow: "0 0 15px rgba(168,85,247,0.2)" } : { scale: 1 }}
                                        className={`w-8 h-8 md:w-10 md:h-10 rounded-full border flex items-center justify-center transition-all duration-700 ${step > i ? 'bg-purple-600 border-purple-500' :
                                            step === i + 1 ? 'border-purple-500/50 bg-[#16162a]' :
                                                'border-white/5 bg-[#0a0a14]'
                                            }`}
                                    >
                                        {step > i ? <CheckCircle2 className="text-white" size={14} md:size={18} /> : <s.icon className={step === i + 1 ? 'text-purple-300' : 'text-white/20'} size={14} md:size={18} />}
                                    </motion.div>
                                    <span className={`text-[8px] md:text-[9px] tracking-[0.2em] uppercase font-be font-medium transition-colors ${step === i + 1 ? 'text-white' : 'text-white/10'
                                        }`}>
                                        {s.title.split(' ')[1] || s.title}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 overflow-y-auto p-2 md:p-1 relative">
                        <AnimatePresence mode="wait">
                            {step === 1 && (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="max-w-4xl mx-auto space-y-2"
                                >
                                    <div className="max-w-4xl mx-auto w-full space-y-10">
                                        {/* Title Input Case */}
                                        <div className="space-y-4 mt-5 md:mt-10">
                                            <div className="flex items-center gap-4">
                                                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />
                                                <label className="text-[10px] md:text-xs font-be tracking-[0.4em] uppercase text-white/20">
                                                    Memory Naming
                                                </label>
                                                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
                                            </div>
                                            <input
                                                placeholder="Give this fragment a name..."
                                                value={formData.title}
                                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                className="w-full bg-transparent text-center text-sm
                                                 md:text-sm font-fraunces text-white placeholder-white/[0.03] focus:outline-none transition-all italic border-b border-white/5 pb-6 focus:border-purple-500/30"
                                            />
                                        </div>

                                        {/* Caption with Markdown Editor */}
                                        <div className="space-y-1 md:space-y-1">
                                            <div className="flex items-center justify-between">
                                                <label className="block text-[9px] md:text-sm font-be tracking-widest uppercase text-white/20">
                                                    Inner Reflection
                                                </label>
                                                <button
                                                    onClick={() => setShowPreview(!showPreview)}
                                                    className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[8px] md:text-xs text-white/60 hover:text-white hover:bg-white/10 transition-all"
                                                >
                                                    {showPreview ? <EyeOff size={10} md:size={14} /> : <Eye size={10} md:size={14} />}
                                                    {showPreview ? 'Edit' : 'Preview'}
                                                </button>
                                            </div>

                                            {/* Formatting Toolbar */}
                                            {!showPreview && (
                                                <div className="flex flex-wrap gap-0.5 p-1 md:gap-1 md:p-3 bg-white/5 border border-white/10 rounded-lg md:rounded-2xl">
                                                    {formatActions.map((action, i) => (
                                                        <button
                                                            key={i}
                                                            onClick={action.action}
                                                            title={action.label}
                                                            className="p-1.5 md:p-2 hover:bg-white/10 rounded-lg transition-all group"
                                                        >
                                                            <action.icon className="text-white/40 group-hover:text-white transition-colors" size={12} md:size={16} />
                                                        </button>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Editor/Preview */}
                                            <div className="relative group/editor">
                                                {showPreview ? (
                                                    <div className="w-full bg-white/[0.02] border border-white/10 rounded-[2rem] p-10 min-h-[400px] text-lg leading-relaxed shadow-inner">
                                                        <MarkdownPreview content={formData.caption} />
                                                    </div>
                                                ) : (
                                                    <div className="relative">
                                                        <textarea
                                                            ref={textareaRef}
                                                            placeholder="Unfold your soul thoughts here..."
                                                            value={formData.caption}
                                                            onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                                                            rows={16}
                                                            className="w-full bg-white/[0.03] border border-white/10 rounded-[2rem] p-12 text-md md:text-sm font-be font-light text-white/80 placeholder-white/[0.05] focus:outline-none focus:border-purple-500/40 transition-all resize-none leading-relaxed shadow-2xl custom-scrollbar"
                                                        />
                                                        <div className="absolute bottom-6 right-8 text-[10px] font-mono text-white/10 tracking-widest sibling-focus:text-purple-400/40 transition-colors uppercase">
                                                            {formData.caption.length} characters
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Markdown Guide */}
                                        <div className="text-[9px] md:text-xs text-white/20 font-mono space-y-0.5 bg-white/5 rounded-lg p-2">
                                            <div className="font-be tracking-widest uppercase text-white/30 mb-0.5 md:mb-2">Help:</div>
                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-2">
                                                <div>**bold**</div>
                                                <div>*italic*</div>
                                                <div># H1</div>
                                                <div>* List</div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {step === 2 && (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="max-w-4xl mx-auto space-y-12"
                                >
                                    {/* Mood Selection */}
                                    <div className="space-y-6">
                                        <h3 className="text-xl font-fraunces text-white/90">Choosing the Mood</h3>
                                        <div className="grid grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
                                            {moods.filter(m => m.id !== 'all').map(mood => (
                                                <button
                                                    key={mood.id}
                                                    onClick={() => setFormData({ ...formData, mood_id: mood.id })}
                                                    className={`p-3 md:p-6 rounded-2xl md:rounded-3xl border transition-all duration-500 flex flex-col items-center gap-2 md:gap-4 group ${formData.mood_id === mood.id
                                                        ? 'bg-purple-600/20 border-purple-500 shadow-[0_0_30px_rgba(168,85,247,0.1)]'
                                                        : 'bg-white/5 border-white/10 opacity-40 hover:opacity-100 hover:bg-white/10'
                                                        }`}
                                                >
                                                    <mood.icon className={`w-5 h-5 md:w-8 md:h-8 transition-transform duration-500 group-hover:scale-110 ${formData.mood_id === mood.id ? mood.color : 'text-white'}`} />
                                                    <span className="text-[8px] md:text-xs tracking-[0.2em] md:tracking-widest uppercase font-be text-center">{mood.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Featured & Special Options */}
                                    <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-8 space-y-8">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className={`p-4 rounded-2xl ${formData.is_featured ? 'bg-amber-500/20 text-amber-400' : 'bg-white/5 text-white/20'}`}>
                                                    <Star size={24} className={formData.is_featured ? 'fill-amber-400' : ''} />
                                                </div>
                                                <div>
                                                    <h4 className="text-lg font-fraunces text-white">Featured Memory</h4>
                                                    <p className="text-xs text-white/40 font-be tracking-wider uppercase mt-1">Shall this echo shine brighter in the galaxy?</p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => setFormData(f => ({ ...f, is_featured: !f.is_featured }))}
                                                className={`w-14 h-7 rounded-full relative transition-all duration-500 ${formData.is_featured ? 'bg-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.3)]' : 'bg-white/10'}`}
                                            >
                                                <motion.div
                                                    animate={{ x: formData.is_featured ? 32 : 4 }}
                                                    className="absolute top-1.5 w-4 h-4 bg-white rounded-full shadow-lg"
                                                />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Visual Style & Background */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                        <div className="space-y-6">
                                            <h3 className="text-xl font-fraunces text-white/90">Display Style</h3>
                                            <div className="space-y-3">
                                                {['dreamy', 'cinematic', 'minimal', 'vibrant'].map(style => (
                                                    <button
                                                        key={style}
                                                        onClick={() => setFormData({ ...formData, display_style: style })}
                                                        className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between group transition-all ${formData.display_style === style
                                                            ? 'bg-indigo-600/20 border-indigo-500/50 text-white'
                                                            : 'bg-white/5 border-white/5 text-white/30 hover:text-white/60'
                                                            }`}
                                                    >
                                                        <span className="text-xs tracking-widest uppercase ml-2">{style}</span>
                                                        <div className={`w-2 h-2 rounded-full ${formData.display_style === style ? 'bg-indigo-400' : 'bg-white/10'}`} />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <h3 className="text-xl font-fraunces text-white/90">Background Magic</h3>
                                            <div className="space-y-3">
                                                {['stars', 'rain', 'aurora', 'mist'].map(effect => (
                                                    <button
                                                        key={effect}
                                                        onClick={() => setFormData({ ...formData, background_effect: effect })}
                                                        className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between group transition-all ${formData.background_effect === effect
                                                            ? 'bg-purple-600/20 border-purple-500/50 text-white'
                                                            : 'bg-white/5 border-white/5 text-white/30 hover:text-white/60'
                                                            }`}
                                                    >
                                                        <span className="text-xs tracking-widest uppercase ml-2">{effect}</span>
                                                        <div className={`w-2 h-2 rounded-full ${formData.background_effect === effect ? 'bg-purple-400' : 'bg-white/10'}`} />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {step === 3 && (
                                <motion.div
                                    key="step3"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="max-w-4xl mx-auto space-y-12 pb-10"
                                >
                                    {/* Media Upload */}
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-xl font-fraunces text-white/90">Echoes & Visuals</h3>
                                            <div className="flex flex-col items-end gap-2">
                                                <button
                                                    onClick={() => fileInputRef.current?.click()}
                                                    disabled={uploadingMedia}
                                                    className="px-6 py-3 rounded-full bg-white/5 border border-white/10 text-[10px] tracking-widest uppercase text-purple-200 hover:bg-purple-500/20 transition-all flex items-center gap-2"
                                                >
                                                    {uploadingMedia ? (
                                                        <div className="w-3 h-3 border-t-2 border-white rounded-full animate-spin" />
                                                    ) : (
                                                        <Upload size={14} />
                                                    )}
                                                    {uploadingMedia ? 'Uploading...' : 'Add Echoes'}
                                                </button>
                                                <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full border border-white/5">
                                                    <span className="text-[8px] tracking-[0.2em] uppercase text-white/30">Auto resonance</span>
                                                    <button
                                                        onClick={() => setFormData(f => ({ ...f, auto_pilot: !f.auto_pilot }))}
                                                        className={`w-8 h-4 rounded-full relative transition-colors ${formData.auto_pilot ? 'bg-purple-600' : 'bg-white/10'}`}
                                                    >
                                                        <motion.div
                                                            animate={{ x: formData.auto_pilot ? 18 : 2 }}
                                                            className="absolute top-1 w-2 h-2 bg-white rounded-full"
                                                        />
                                                    </button>
                                                </div>
                                            </div>
                                            <input
                                                type="file"
                                                multiple
                                                ref={fileInputRef}
                                                onChange={handleFileUpload}
                                                className="hidden"
                                                accept="image/*,video/*,audio/*"
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                            {mediaList.map((media) => (
                                                <motion.div
                                                    layout
                                                    key={media.id}
                                                    className="relative aspect-square rounded-2xl bg-white/5 border border-white/10 overflow-hidden group"
                                                >
                                                    {media.type === 'image' && (
                                                        <img src={media.url} className="w-full h-full object-cover" alt="" />
                                                    )}
                                                    {media.type === 'video' && (
                                                        <video src={media.url} className="w-full h-full object-cover" muted loop autoPlay />
                                                    )}
                                                    {media.type === 'audio' && (
                                                        <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-500/5">
                                                            <div className="relative">
                                                                <Music size={24} className="text-emerald-400" />
                                                                <div className="absolute inset-0 bg-emerald-400 blur-xl opacity-20" />
                                                            </div>
                                                            <span className="text-[8px] text-emerald-400/40 font-mono mt-2 uppercase tracking-tighter truncate w-20 text-center">
                                                                {media.name}
                                                            </span>
                                                        </div>
                                                    )}
                                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4">
                                                        <textarea
                                                            placeholder="Add a caption..."
                                                            value={media.caption}
                                                            onChange={(e) => {
                                                                const newCaption = e.target.value;
                                                                setMediaList(prev => prev.map(m =>
                                                                    m.id === media.id ? { ...m, caption: newCaption } : m
                                                                ));
                                                            }}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="w-full h-2/3 bg-white/10 border border-white/20 rounded-xl p-2 text-[10px] text-white placeholder-white/30 focus:outline-none focus:border-purple-500/50 resize-none transition-all mb-2"
                                                        />
                                                        <button
                                                            onClick={() => removeMedia(media.id)}
                                                            className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/40 transition-all"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </motion.div>
                                            ))}

                                            {/* Placeholder */}
                                            {mediaList.length === 0 && !uploadingMedia && (
                                                <button
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="aspect-square rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-2 text-white/20 hover:text-white/40 hover:border-white/20 transition-all"
                                                >
                                                    <ImageIcon size={24} />
                                                    <span className="text-[10px] uppercase font-be">Empty</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Categories & Tags */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                        <div className="space-y-6">
                                            <h3 className="text-xl font-fraunces text-white/90">Categories</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {categories.map(cat => (
                                                    <button
                                                        key={cat.id}
                                                        onClick={() => toggleCategory(cat.id)}
                                                        className={`px-6 py-3 rounded-full text-[10px] tracking-widest uppercase font-be transition-all border ${formData.categories.includes(cat.id)
                                                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                                                            : 'bg-white/5 border-white/10 text-white/40 hover:border-white/20'
                                                            }`}
                                                    >
                                                        {cat.name}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <h3 className="text-xl font-fraunces text-white/90">Neural Tags</h3>
                                            <div className="space-y-4 ">
                                                <div className="relative">
                                                    <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={14} />
                                                    <input
                                                        placeholder="Type and press Enter..."
                                                        value={tagInput}
                                                        onChange={e => setTagInput(e.target.value)}
                                                        onKeyDown={addTag}
                                                        className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-sm font-be text-white placeholder-white/20 focus:outline-none focus:border-purple-500/50 transition-all"
                                                    />
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {formData.tags.map(tag => (
                                                        <span
                                                            key={tag}
                                                            className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 rounded-lg text-[10px] text-purple-300 flex items-center gap-2"
                                                        >
                                                            #{tag}
                                                            <button onClick={() => removeTag(tag)} className="hover:text-white">
                                                                <X size={10} />
                                                            </button>
                                                        </span>
                                                    ))}
                                                </div>

                                                {/* Suggestions from existing tags */}
                                                {allExistingTags.length > 0 && (
                                                    <div className="pt-4 border-t border-white/5">
                                                        <p className="text-[9px] uppercase tracking-widest text-white/20 mb-3">Previous echoes</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {allExistingTags
                                                                .filter(et => !formData.tags.some(t => t.toLowerCase() === et.name.toLowerCase()))
                                                                .map(et => (
                                                                    <button
                                                                        key={et.id}
                                                                        onClick={() => {
                                                                            setFormData(prev => ({
                                                                                ...prev,
                                                                                tags: [...prev.tags, et.name]
                                                                            }));
                                                                        }}
                                                                        className="px-3 py-1 bg-white/5 border border-white/5 rounded-lg text-[9px] text-white/40 hover:border-purple-500/30 hover:text-purple-300 transition-all"
                                                                    >
                                                                        {et.name}
                                                                    </button>
                                                                ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Footer Actions */}
                    <div className="py-2 px-3 md:py-4 md:px-10 border-t border-white/5 flex items-center justify-between bg-[#0a0a14] relative z-10">
                        <div className="flex items-center gap-1 md:gap-4">
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex items-center gap-1 text-red-400 text-[8px] md:text-xs font-be italic"
                                >
                                    <AlertCircle size={10} md:size={14} />
                                    {error.substring(0, 15)}...
                                </motion.div>
                            )}
                        </div>

                        <div className="flex gap-1.5 md:gap-4">
                            {/* Full Preview Button */}
                            {step === 1 && (
                                <button
                                    onClick={() => setShowFullPreview(true)}
                                    className="px-3 py-1.5 md:px-6 md:py-2.5 rounded-full border border-white/10 text-white/60 hover:text-white hover:bg-white/5 transition-all text-[9px] md:text-[10px] tracking-widest uppercase flex items-center gap-1 md:gap-2"
                                >
                                    <Eye size={12} md:size={16} />
                                    <span>Preview</span>
                                </button>
                            )}

                            {step > 1 && (
                                <button
                                    onClick={() => setStep(s => s - 1)}
                                    className="px-4 py-1.5 md:px-8 md:py-2.5 rounded-full border border-white/10 text-white/40 hover:text-white transition-all text-[9px] md:text-[10px] tracking-widest uppercase flex items-center gap-1 md:gap-2"
                                >
                                    <ChevronLeft size={12} md:size={16} />
                                    Prev
                                </button>
                            )}

                            {step < 3 ? (
                                <button
                                    onClick={() => setStep(s => s + 1)}
                                    className="px-5 py-1.5 md:px-10 md:py-2.5 rounded-full bg-white/5 border border-white/20 text-white hover:bg-white/10 transition-all text-[9px] md:text-[10px] tracking-widest uppercase flex items-center gap-1 md:gap-2"
                                >
                                    Next
                                    <ChevronRight size={12} md:size={16} />
                                </button>
                            ) : (
                                <button
                                    onClick={handleSubmit}
                                    disabled={isSubmitting || uploadingMedia}
                                    className="px-5 py-1.5 md:px-12 md:py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-xl shadow-purple-500/20 hover:scale-[1.05] active:scale-[0.98] transition-all text-[9px] md:text-[10px] tracking-widest uppercase font-medium disabled:opacity-50"
                                >
                                    {isSubmitting ? '...' : 'Crystallize'}
                                </button>
                            )}
                        </div>
                    </div>
                </motion.div>
            </motion.div>

            {/* Full Preview Modal */}
            <AnimatePresence>
                {showFullPreview && (
                    <FullPreviewModal
                        isOpen={showFullPreview}
                        onClose={() => setShowFullPreview(false)}
                        formData={formData}
                        mediaList={mediaList}
                        moods={moods}
                    />
                )}
            </AnimatePresence>
        </>
    );
};

export default PostCreator;