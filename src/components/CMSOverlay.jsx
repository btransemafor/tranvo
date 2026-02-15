import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
    Plus, Settings, LogOut, Edit3, Image as ImageIcon,
    Layers, Sliders, Eye, EyeOff, Save, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import ArchitectPanel from './ArchitectPanel';

const CMSOverlay = () => {
    const { isCreator, logout, user } = useAuth();
    const [isExpanded, setIsExpanded] = useState(false);
    const [editMode, setEditMode] = useState(true); // Architect active by default when logged in
    const [showArchitectPanel, setShowArchitectPanel] = useState(false);

    if (!isCreator) return null;

    return (
        <div className="fixed inset-0 pointer-events-none z-[100] font-sans">
            {/* HUD - Toolbar */}
            <div className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-2 px-6 py-3 bg-black/40 backdrop-blur-2xl border border-white/10 rounded-full pointer-events-auto shadow-2xl animate-fade-in-down">
                <div className="flex items-center gap-3 pr-4 border-r border-white/10">
                    <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                    <span className="text-[10px] text-purple-200 uppercase tracking-[0.2em] font-light">Architect Mode</span>
                </div>

                <div className="flex items-center gap-1 pl-2">
                    <button
                        onClick={() => setEditMode(!editMode)}
                        className={`p-2 rounded-full transition-all ${editMode ? 'text-white bg-white/10' : 'text-white/30 hover:text-white/60'}`}
                        title={editMode ? "Disable Edit Indicators" : "Enable Edit Indicators"}
                    >
                        {editMode ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>



                    <button className="p-2 text-white/30 hover:text-white hover:bg-white/10 rounded-full transition-all focus:outline-none focus:ring-0">
                        <Settings size={16} />
                    </button>

                    <button
                        onClick={logout}
                        className="p-2 text-white/30 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-all"
                        title="Disconnect Sequence"
                    >
                        <LogOut size={16} />
                    </button>
                </div>
            </div>

            {/* Floating Action Menu (Bottom Right) */}
            <div className="absolute bottom-10 right-10 pointer-events-auto">
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="w-14 h-14 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-full flex items-center justify-center shadow-2xl text-white border border-white/20"
                >
                    {isExpanded ? <X size={24} /> : <Plus size={24} />}
                </motion.button>

                <AnimatePresence>
                    {isExpanded && (
                        <div className="absolute bottom-20 right-0 flex flex-col gap-4 items-end">
                            {[
                                { icon: <Edit3 size={18} />, label: 'New Post', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
                                { icon: <ImageIcon size={18} />, label: 'Upload Media', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
                                { icon: <Sliders size={18} />, label: 'Tune Vibe', color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
                                { icon: <Layers size={18} />, label: 'Architect Panel', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' }
                            ].map((item, i) => (
                                <motion.button
                                    key={i}
                                    initial={{ opacity: 0, y: 20, scale: 0.8 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 20, scale: 0.8 }}
                                    transition={{ delay: i * 0.05 }}
                                    onClick={() => {
                                        if (item.label === 'New Post') {
                                            window.dispatchEvent(new CustomEvent('soul-trigger-new-post'));
                                            setIsExpanded(false);
                                        }
                                        if (item.label === 'Architect Panel') {
                                            setShowArchitectPanel(true);
                                            setIsExpanded(false);
                                        }
                                    }}
                                    className={`flex items-center gap-3 px-4 py-2 rounded-xl border backdrop-blur-xl shadow-lg transition-all hover:scale-105 ${item.color}`}
                                >
                                    <span className="text-[10px] uppercase tracking-widest font-medium">{item.label}</span>
                                    {item.icon}
                                </motion.button>
                            ))}
                        </div>
                    )}
                </AnimatePresence>
            </div>

            {/* Edit Layer Hint (Only visible when editMode is toggle on) */}
            {editMode && (
                <style dangerouslySetInnerHTML={{
                    __html: `
          .architect-editable { position: relative; }
          .architect-editable::after {
            content: 'EDIT';
            position: absolute;
            top: -10px;
            right: -10px;
            background: #a855f7;
            color: white;
            font-size: 8px;
            padding: 2px 4px;
            border-radius: 4px;
            opacity: 0.3;
            transition: opacity 0.3s;
            pointer-events: none;
            z-index: 10;
          }
          .architect-editable:hover::after { opacity: 1; }
          .architect-editable:hover { outline: 1px dashed #a855f7; }
        `}} />
            )}

            <AnimatePresence>
                {showArchitectPanel && <ArchitectPanel onClose={() => setShowArchitectPanel(false)} />}
            </AnimatePresence>
        </div>
    );
};

export default CMSOverlay;
