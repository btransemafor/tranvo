
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, X, Volume2, Mic } from 'lucide-react';
import api from '../services/api';

const MessageExperience = ({ onClose }) => {
    const [mood, setMood] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [audio, setAudio] = useState(null);
    const [playing, setPlaying] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!mood.trim()) return;

        setLoading(true);
        setMessage(null);
        setAudio(null);

        try {
            // 1. Get Text Message
            const res = await api.generateAIMessage(mood);
            if (res.success) {
                console.log("Generated message:", res.data.message);
                setMessage(res.data.message);

                // 2. Automatically fetch audio for the message (optional, but requested implicitly by "read it" earlier)
                // Let's not auto-fetch audio to save tokens unless user clicks play?
                // Or maybe the user wants the "experience" to include voice.
                // Let's keep it text first, and add a "Listen" button.
            }
        } catch (error) {
            console.error(error);
            setMessage("Vũ trụ đang im lặng... hãy thử lại sau nhé.");
        } finally {
            setLoading(false);
        }
    };

    const handlePlayAudio = async () => {
        if (!message) return;
        if (audio) {
            audio.play();
            setPlaying(true);
            return;
        }

        try {
            const res = await api.generateAISpeech(message);
            if (res.success && res.data.audio) {
                // Debug: log the first 100 chars to check prefix
                console.log('Audio data prefix:', res.data.audio.slice(0, 100));
                if (!res.data.audio.startsWith('data:audio/wav;base64,')) {
                    alert('Audio data is not in WAV format or missing data URI prefix.');
                    return;
                }
                // Check for silent/corrupt WAV (all A's or very short)
                const base64 = res.data.audio.replace('data:audio/wav;base64,', '');
                if (/^A{100,}$/.test(base64) || base64.length < 200) {
                    alert('Audio data appears to be silent or corrupt. (All "A"s or too short)');
                    return;
                }
                const audioObj = new Audio(res.data.audio);
                audioObj.onended = () => setPlaying(false);
                setAudio(audioObj);
                audioObj.play();
                setPlaying(true);
            }
        } catch (error) {
            console.error("Audio generation failed", error);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="relative w-full max-w-lg bg-[#0d0d16] border border-white/10 rounded-3xl p-8 overflow-hidden shadow-[0_0_50px_rgba(168,85,247,0.2)]"
                onClick={e => e.stopPropagation()}
            >
                {/* Background Effects */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/20 blur-[80px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/20 blur-[80px] rounded-full pointer-events-none translate-y-1/2 -translate-x-1/2" />

                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 text-white/30 hover:text-white transition-colors z-10"
                >
                    <X size={20} />
                </button>

                <div className="relative z-10 space-y-8 text-center">
                    <div className="space-y-2">
                        <Sparkles className="w-8 h-8 text-purple-300 mx-auto animate-pulse" />
                        <h2 className="text-2xl font-fraunces italic text-white">Chia sẻ cùng Trân</h2>
                        <p className="text-sm font-be text-white/50 tracking-wide">
                            Tâm trạng của bạn hôm nay thế nào? <br />
                            Hãy để Trân lắng nghe và gửi đến bạn một thông điệp từ vũ trụ...
                        </p>
                    </div>

                    {!message ? (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="relative group">
                                <input
                                    type="text"
                                    value={mood}
                                    onChange={(e) => setMood(e.target.value)}
                                    placeholder="Ví dụ: Mình cảm thấy hơi lạc lõng..."
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-center text-white placeholder-white/20 focus:outline-none focus:border-purple-500/50 transition-all font-be"
                                    autoFocus
                                />
                                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/20 to-indigo-500/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none blur-sm -z-10" />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !mood.trim()}
                                className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl text-white font-be font-medium tracking-widest uppercase hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        <span>Connecting...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Gửi vào vũ trụ</span>
                                        <Send size={16} />
                                    </>
                                )}
                            </button>
                        </form>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-6"
                        >
                            <div className="p-6 bg-white/5 rounded-2xl border border-white/10 relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50" />
                                <p className="font-fraunces italic text-lg leading-relaxed text-purple-100">
                                    "{message}"
                                </p>
                            </div>

                            <div className="flex justify-center gap-4">
                                <button
                                    onClick={handlePlayAudio}
                                    className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all group"
                                >
                                    {playing ? (
                                        <div className="flex gap-1 items-center h-4">
                                            <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-1 bg-purple-400 rounded-full" />
                                            <motion.div animate={{ height: [8, 16, 8] }} transition={{ repeat: Infinity, duration: 0.5, delay: 0.1 }} className="w-1 bg-purple-400 rounded-full" />
                                            <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 0.5, delay: 0.2 }} className="w-1 bg-purple-400 rounded-full" />
                                        </div>
                                    ) : (
                                        <Volume2 size={18} className="text-purple-300 group-hover:scale-110 transition-transform" />
                                    )}
                                    <span className="text-xs font-be uppercase tracking-wider">Nghe Trân nói</span>
                                </button>

                                <button
                                    onClick={() => { setMessage(null); setMood(''); setAudio(null); }}
                                    className="px-6 py-3 rounded-full bg-transparent border border-white/10 hover:bg-white/5 transition-all text-xs font-be uppercase tracking-wider"
                                >
                                    Chia sẻ tiếp
                                </button>
                            </div>
                        </motion.div>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
};

export default MessageExperience;
