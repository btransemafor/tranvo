import React, { useEffect, useState, useRef } from "react";
import api from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
// import { motion, AnimatePresence } from "framer-motion";

/**
 * MysticalLetterCard - A visually rich, emotionally comforting torn paper letter card.
 * Features: torn ragged edges, warm purple-lavender parchment gradient, starry sparkle,
 * glowing handwritten quote, elegant gold title, signature, envelope flap shadow, dreamy bloom.
 *
 * Props: none (content is fixed per user brief, but now fetches random message)
 */
const TYPE_SPEED = 22; // ms per char
const MysticalLetterCard = ({ propMessage }) => {
  const { t } = useLanguage();
  const [quote, setQuote] = useState("");
  const [author, setAuthor] = useState("-- Trần");
  const [loading, setLoading] = useState(true);
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  const typeIndex = useRef(0);
  const fullQuote = (typeof quote === 'string' && quote) ? quote : "Trân không thể giải quyết hết những điều khiến bạn đau,\nnhưng Trân hứa sẽ luôn lắng nghe bạn.";

  // Fetch random message
  useEffect(() => {
    if (propMessage) {
      setQuote(propMessage.content || "");
      setAuthor(propMessage.author ? `-- ${propMessage.author}` : "-- Trần");
      setLoading(false);
      return;
    }
    const fetchMessage = async () => {
      try {
        const res = await api.request('/messages/random', { method: 'GET' });
        if (res && res.data) {
          setQuote(res.data.content || "");
          setAuthor(res.data.author ? `-- ${res.data.author}` : "-- Trần");
        } else {
          setQuote("Trần không thể giải quyết hết những điều khiến bạn đau,\nnhưng Trần hứa sẽ luôn lắng nghe bạn.");
          setAuthor("-- Trần");
        }
      } catch (err) {
        setQuote("Trần không thể giải quyết hết những điều khiến bạn đau,\nnhưng Trần hứa sẽ luôn lắng nghe bạn.");
        setAuthor("-- Trần");
        console.error("Failed to fetch ethereal message:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMessage();
  }, [propMessage]);


  // Typewriter effect
  useEffect(() => {
    if (loading) return;
    setDisplayed("");
    setDone(false);
    typeIndex.current = 0;
    let timeoutId = null;
    const chars = Array.from(fullQuote.replace(/\r/g, ""));
    function typeNext() {
      if (typeIndex.current < chars.length) {
        // Only append if char is defined
        const char = chars[typeIndex.current];
        setDisplayed((prev) => prev + (char === "\n" ? "<br />" : (char || "")));
        typeIndex.current++;
        timeoutId = setTimeout(typeNext, TYPE_SPEED + (char === "," ? 120 : 0));
      } else {
        setDone(true);
      }
    }
    timeoutId = setTimeout(typeNext, 400);
    return () => timeoutId && clearTimeout(timeoutId);
  }, [loading, fullQuote]);

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-lg mx-auto aspect-[3/4] p-6 sm:p-8 bg-gradient-to-br from-[#a18cd1] via-[#fbc2eb] to-[#6a4fa3] shadow-2xl rounded-3xl overflow-hidden" style={{
      boxShadow: '0 8px 32px 0 rgba(60, 30, 90, 0.35), 0 1.5rem 3rem #2d193a55',
      filter: 'blur(0.5px) saturate(1.1) brightness(1.05)',
      borderRadius: '2.5rem',
    }}>
      {/* Envelope Flap Shadow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[90%] h-8 z-10" style={{
        boxShadow: '0 16px 32px 0 #2d193a55',
        borderBottomLeftRadius: '2rem',
        borderBottomRightRadius: '2rem',
        opacity: 0.45,
      }} />
      {/* Torn Edges Mask */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-20" viewBox="0 0 400 540" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="bloom" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <pattern id="starry" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="8" cy="12" r="1.2" fill="#fff8" />
            <circle cx="28" cy="30" r="0.7" fill="#fff6" />
            <circle cx="20" cy="20" r="0.9" fill="#fff5" />
            <circle cx="35" cy="10" r="0.5" fill="#fff7" />
          </pattern>
        </defs>
        {/* Ragged torn edge path */}
        <path d="M0,30 Q20,0 60,20 Q100,40 140,10 Q180,30 220,0 Q260,30 300,10 Q340,40 400,20 L400,520 Q360,540 320,520 Q280,540 240,520 Q200,540 160,520 Q120,540 80,520 Q40,540 0,520 Z" fill="url(#starry)" filter="url(#bloom)" opacity="0.18" />
        <path d="M0,30 Q20,0 60,20 Q100,40 140,10 Q180,30 220,0 Q260,30 300,10 Q340,40 400,20 L400,520 Q360,540 320,520 Q280,540 240,520 Q200,540 160,520 Q120,540 80,520 Q40,540 0,520 Z" fill="none" stroke="#fff6" strokeWidth="2.5" opacity="0.13" />
      </svg>
      {/* Starry Sparkle Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none" style={{
        background: 'repeating-radial-gradient(circle at 60% 20%, #fff8 0.5px, transparent 1.5px 100px)',
        opacity: 0.13,
        mixBlendMode: 'screen',
      }} />
      {/* Letter Content */}
      <div className="relative z-30 flex flex-col items-center justify-center h-full w-full px-2 py-6 text-center" style={{
        filter: 'drop-shadow(0 2px 8px #fff3) blur(0.2px)',
      }}>
        <div className="mb-2 text-[1.1rem] sm:text-lg tracking-widest font-serif font-semibold text-[#e6d7b6] drop-shadow-lg" style={{
          letterSpacing: '0.18em',
          textShadow: '0 1px 8px #fff8, 0 0.5px 0 #bfae7b',
          fontFamily: 'serif, Georgia, Times New Roman',
        }}>
          {t.letter.resonance.toUpperCase()}
        </div>
        <blockquote className="my-6 text-[1.25rem] sm:text-2xl font-extralight italic text-[#fff9] min-h-[4.5em]" style={{
          fontFamily: 'cursive, "Comic Sans MS", "Brush Script MT", Arial',
          textShadow: '0 2px 16px #fff7, 0 0.5px 0 #bfae7b',
          filter: 'brightness(1.15) blur(0.1px)',
          transition: 'color 0.3s',
        }}>
          <span dangerouslySetInnerHTML={{ __html: loading ? '...' : `“${displayed}${done ? '”' : ''}` }} />
        </blockquote>
        <div className="mt-2 text-base sm:text-lg font-medium text-[#e6d7b6] flex items-center justify-center gap-2" style={{
          fontFamily: 'cursive, "Comic Sans MS", "Brush Script MT", Arial',
          textShadow: '0 1px 8px #fff8',
        }}>
          <span className="text-lg text-[#e6d7b6]">{(typeof author === 'string' && author && author !== '-- undefined') ? author : '-- Trần'}</span>
          <span className="text-pink-300 text-xl ml-1" style={{
            filter: 'drop-shadow(0 0 4px #fff7)',
          }}>♥</span>
        </div>
      </div>
      {/* Soft bloom overlay */}
      <div className="absolute inset-0 z-40 pointer-events-none" style={{
        background: 'radial-gradient(ellipse at 60% 20%, #fff7 0%, transparent 70%)',
        opacity: 0.18,
        filter: 'blur(8px)',
        mixBlendMode: 'screen',
      }} />

    </div>
  );
}

export default MysticalLetterCard;
