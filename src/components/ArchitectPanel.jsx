import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Calendar, Search, Loader2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { parseDate } from '../lib/utils';
import { cn } from './EmotionalUniverse';

const ArchitectPanel = ({ onClose }) => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [featuredId, setFeaturedId] = useState(null);

    // Fetch posts and current featured
    const fetchPosts = async () => {
        setLoading(true);
        try {
            // Fetch all posts (first page only for now, or implement pagination)
            const res = await api.get('/posts?limit=50');
            if (res.success) {
                setPosts(res.data.posts);
                const featured = res.data.posts.find(p => p.isFeatured);
                if (featured) setFeaturedId(featured.id);
            }

            // Allow separate fetch for featured just in case pagination missed it
            const featuredRes = await api.get('/posts/featured');
            if (featuredRes.success && featuredRes.data) {
                setFeaturedId(featuredRes.data.id);
            }

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    const handleSetFeatured = async (postId) => {
        try {
            const res = await api.put(`/posts/${postId}/featured`);
            if (res.success) {
                setFeaturedId(postId);
                // Update local state to reflect change immediately if needed
                setPosts(prev => prev.map(p => ({
                    ...p,
                    isFeatured: p.id === postId
                })));

                // Dispatch event to refresh SoulFeaturedPost if it's listening? 
                // Or just rely on page refresh for now. 
                // SoulFeaturedPost doesn't listen to events, but we can trigger a reload via window location or context.
                // But for now just updating the DB is enough.
            }
        } catch (err) {
            console.error("Failed to set featured post:", err);
            alert("Failed to update priority.");
        }
    };

    const filteredPosts = posts.filter(post =>
        post.title?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 pointer-events-auto"
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="w-full max-w-2xl bg-[#0a0a0f] border border-purple-500/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
            >
                {/* Header */}
                <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400">
                            <Star size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-cinzel text-white">Architect Panel</h2>
                            <p className="text-xs text-white/40 font-mono tracking-wider">SYSTEM CONFIGURATION</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-white/10 text-white/40 hover:text-white transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Sub-header / Search */}
                <div className="p-4 border-b border-white/5 bg-black/20">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                        <input
                            type="text"
                            placeholder="Search memories..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors"
                        />
                    </div>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                    {loading ? (
                        <div className="flex justify-center py-10">
                            <Loader2 className="animate-spin text-purple-500" />
                        </div>
                    ) : (
                        filteredPosts.map(post => (
                            <div
                                key={post.id}
                                className={cn(
                                    "group flex items-center justify-between p-4 rounded-xl border transition-all duration-300",
                                    featuredId === post.id
                                        ? "bg-purple-500/10 border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.1)]"
                                        : "bg-white/[0.02] border-white/5 hover:bg-white/[0.04] hover:border-white/10"
                                )}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={cn(
                                        "w-10 h-10 rounded-lg flex items-center justify-center text-lg shadow-inner",
                                        featuredId === post.id ? "bg-purple-500 text-white" : "bg-white/5 text-white/40"
                                    )}>
                                        {post.mood?.icon || '📜'}
                                    </div>
                                    <div>
                                        <h3 className={cn(
                                            "font-medium text-sm transition-colors",
                                            featuredId === post.id ? "text-purple-200" : "text-white/80"
                                        )}>
                                            {post.title || "Untitled Memory"}
                                        </h3>
                                        <div className="flex items-center gap-3 mt-1">
                                            <span className="flex items-center gap-1 text-[10px] text-white/30 font-mono">
                                                <Calendar size={10} />
                                                {parseDate(post.created_at).toLocaleDateString()}
                                            </span>
                                            {post.isFeatured && (
                                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                                    CURRENT PRIORITY
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleSetFeatured(post.id)}
                                    disabled={featuredId === post.id}
                                    className={cn(
                                        "px-4 py-2 rounded-lg text-xs font-medium tracking-wide transition-all",
                                        featuredId === post.id
                                            ? "bg-green-500/20 text-green-300 border border-green-500/30 cursor-default"
                                            : "bg-white/5 text-white/40 border border-white/10 hover:bg-purple-500/20 hover:text-purple-300 hover:border-purple-500/30"
                                    )}
                                >
                                    {featuredId === post.id ? "ACTIVE" : "SET PRIORITY"}
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-white/5 bg-white/[0.02] text-center">
                    <p className="text-[10px] text-white/20 font-mono">
                        System limits to 1 Priority Memory at a time.
                    </p>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default ArchitectPanel;
