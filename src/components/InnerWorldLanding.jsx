import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { Key, Volume2, VolumeX, Sparkles, Quote } from 'lucide-react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import EtherealLetter from './Etherealletter';
import MessageExperience from './MessageExperience';
// ============================================================================
// SECRET LOGIN - Cổng bí mật vào hệ thống
// ============================================================================
const SecretLogin = () => {
  const [revealed, setRevealed] = useState(false);
  const navigate = useNavigate();

  return (
    <motion.div
      onHoverStart={() => setRevealed(true)}
      onHoverEnd={() => setRevealed(false)}
      onClick={() => navigate('/login')}
      className="fixed top-4 left-4 z-[100] cursor-pointer group"
      initial={{ opacity: 0 }}
      animate={{ opacity: revealed ? 0.4 : 0 }}
      whileHover={{ scale: 1.3 }}
      transition={{ duration: 0.5 }}
    >
      <div className="relative w-10 h-10 flex items-center justify-center">
        <motion.div
          className="absolute inset-0 bg-purple-500/30 rounded-full blur-xl"
          animate={{ scale: revealed ? [1, 1.5, 1] : 1 }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <Key size={18} className="text-purple-300/80 relative z-10" />
      </div>
    </motion.div>
  );
};

// ============================================================================
// ENHANCED STARFIELD - Bầu trời sao huyền ảo
// ============================================================================
const StarField = ({ isMobile }) => {
  const [stars] = useState(() =>
    Array.from({ length: isMobile ? 40 : 150 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: Math.random() > 0.9 ? 3 : Math.random() > 0.7 ? 2 : 1,
      opacity: Math.random() * 0.7 + 0.3,
      delay: Math.random() * 5,
      duration: 3 + Math.random() * 4
    }))
  );

  return (
    <div className="absolute inset-0 pointer-events-none">
      {stars.map(star => (
        <motion.div
          key={star.id}
          className="absolute rounded-full bg-white will-change-transform"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: star.size,
            height: star.size,
          }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{
            opacity: [star.opacity * 0.2, star.opacity, star.opacity * 0.2],
            scale: [0.5, 1, 0.5]
          }}
          transition={{
            duration: star.duration,
            repeat: Infinity,
            delay: star.delay,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
};

// ============================================================================
// SHOOTING STARS - Sao băng bay qua
// ============================================================================
const ShootingStars = () => {
  const [shootingStar, setShootingStar] = useState(null);

  useEffect(() => {
    const createShootingStar = () => {
      const newStar = {
        id: Date.now(),
        left: Math.random() * 100,
        top: Math.random() * 50,
      };
      setShootingStar(newStar);
      setTimeout(() => setShootingStar(null), 2000);
    };

    const interval = setInterval(createShootingStar, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {shootingStar && (
        <motion.div
          key={shootingStar.id}
          className="absolute w-1 h-1 bg-white rounded-full"
          style={{
            left: `${shootingStar.left}%`,
            top: `${shootingStar.top}%`,
          }}
          initial={{ opacity: 0, x: 0, y: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: 300,
            y: 200,
          }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2, ease: "easeOut" }}
        >
          <div className="absolute inset-0 w-20 h-px bg-gradient-to-r from-white to-transparent blur-sm" />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ============================================================================
// MUSIC CONTROL - Điều khiển nhạc ambient
// ============================================================================
const MusicIndicator = ({ isPlaying, onClick, isMobile }) => {
  const { t } = useLanguage();

  return (
    <motion.button
      onClick={onClick}
      className={`fixed ${isMobile ? 'bottom-6 right-6' : 'bottom-10 right-10'} z-50 group`}
      initial={{ opacity: 0, scale: 0.8, y: 50 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 2.5, duration: 0.8, type: "spring" }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
    >
      <div className={`flex items-center gap-3 ${isMobile ? 'px-4 py-3 bg-purple-900/90' : 'px-6 py-4 bg-gradient-to-r from-purple-900/50 via-indigo-900/50 to-purple-900/50 backdrop-blur-2xl'} rounded-full border border-purple-300/30 group-hover:border-purple-300/50 shadow-xl shadow-purple-900/30 transition-all duration-500`}>
        {/* Animated bars */}
        <div className="flex items-center gap-1 h-5">
          {[0, 1, 2, 3].map(i => (
            <motion.div
              key={i}
              className={`w-1 rounded-full ${isPlaying ? 'bg-gradient-to-t from-purple-400 to-indigo-300' : 'bg-purple-400/30'}`}
              animate={isPlaying ? {
                height: ["6px", "18px", "10px", "18px", "6px"],
              } : {
                height: "6px"
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.1,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>

        {/* Icon & Text */}
        <div className="flex items-center gap-2.5">
          {isPlaying ? (
            <Volume2 className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-purple-200`} />
          ) : (
            <VolumeX className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-purple-300/50`} />
          )}
          {!isMobile && (
            <span className="text-xs text-purple-200/90 font-light tracking-[0.2em] uppercase">
              {isPlaying ? t.landing.music.pause : t.landing.music.play}
            </span>
          )}
        </div>
      </div>
    </motion.button>
  );
};

// ============================================================================
// FLOATING PARTICLES - Hạt bụi ma thuật
// ============================================================================
const FloatingParticles = ({ isMobile }) => {
  const [particles] = useState(() =>
    Array.from({ length: isMobile ? 20 : 40 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: 20 + Math.random() * 30,
      delay: Math.random() * 15
    }))
  );

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map(particle => (
        <motion.div
          key={particle.id}
          className={`absolute rounded-full bg-purple-300/40 ${isMobile ? '' : 'blur-sm'}`}
          style={{
            left: `${particle.left}%`,
            top: '100%',
            width: particle.size,
            height: particle.size,
          }}
          animate={{
            y: [0, '-120vh'],
            opacity: [0, 0.8, 0.8, 0],
            x: [0, 30, -30, 0]
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: "linear"
          }}
        />
      ))}
    </div>
  );
};

// ============================================================================
// AURORA EFFECT - Cực quang phương Bắc
// ============================================================================
const AuroraEffect = ({ isMobile }) => {
  if (isMobile) return null; // Disable on mobile for performance
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
      <motion.div
        className="absolute top-0 left-0 w-full h-full"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.3), rgba(99, 102, 241, 0.2), transparent)',
        }}
        animate={{
          x: ['-100%', '100%'],
          opacity: [0.2, 0.4, 0.2]
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      <motion.div
        className="absolute top-0 left-0 w-full h-full"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(167, 139, 250, 0.2), rgba(139, 92, 246, 0.3), transparent)',
        }}
        animate={{
          x: ['100%', '-100%'],
          opacity: [0.2, 0.5, 0.2]
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "linear",
          delay: 5
        }}
      />
    </div>
  );
};

// ============================================================================
// DECORATIVE CORNERS - Khung viền trang trí
// ============================================================================
const DecorativeCorners = ({ isMobile }) => {
  const cornerSize = isMobile ? 'w-12 h-12' : 'w-20 h-20';
  const lineWidth = isMobile ? 'w-12' : 'w-20';
  const lineHeight = isMobile ? 'h-12' : 'h-20';

  const corners = [
    { position: isMobile ? 'top-6 left-6' : 'top-10 left-10', rotate: 0, delay: 2.5 },
    { position: isMobile ? 'top-6 right-6' : 'top-10 right-10', rotate: 90, delay: 2.7 },
    { position: isMobile ? 'bottom-6 left-6' : 'bottom-10 left-10', rotate: 270, delay: 2.9 },
    { position: isMobile ? 'bottom-6 right-6' : 'bottom-10 right-10', rotate: 180, delay: 3.1 },
  ];

  return (
    <>
      {corners.map((corner, i) => (
        <motion.div
          key={i}
          className={`absolute ${corner.position} pointer-events-none`}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 0.4, scale: 1 }}
          transition={{ delay: corner.delay, duration: 1.5, type: "spring" }}
        >
          <div className={`${cornerSize} relative`} style={{ transform: `rotate(${corner.rotate}deg)` }}>
            <div className={`absolute top-0 left-0 ${lineWidth} h-px bg-gradient-to-r from-purple-300/60 via-purple-300/30 to-transparent`} />
            <div className={`absolute top-0 left-0 w-px ${lineHeight} bg-gradient-to-b from-purple-300/60 via-purple-300/30 to-transparent`} />
            <motion.div
              className="absolute top-0 left-0 w-3 h-3 rounded-full bg-purple-300/80 blur-sm"
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.6, 1, 0.6]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </div>
        </motion.div>
      ))}
    </>
  );
};

// ============================================================================
// SCROLL INDICATOR - Chỉ dẫn cuộn
// ============================================================================
const ScrollIndicator = ({ isMobile }) => {
  const { t } = useLanguage();

  return (
    <motion.div
      className="flex flex-col items-center gap-3"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 0.5, y: 0 }}
      transition={{ delay: 3.5, duration: 1.5 }}
    >
      <span className={`${isMobile ? 'text-[9px]' : 'text-[11px]'} tracking-[0.3em] uppercase text-purple-200/60 font-light`}>
        {t.landing.scroll}
      </span>
      <div className={`${isMobile ? 'w-5 h-7' : 'w-6 h-9'} rounded-full border border-purple-300/40 p-1.5 flex justify-center relative overflow-hidden`}>
        <motion.div
          className="w-1 bg-gradient-to-b from-purple-300 to-transparent rounded-full"
          animate={{
            height: ["0%", "50%"],
            y: [0, 15]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>
    </motion.div>
  );
};

// ============================================================================
// ETHEREAL LETTER - Bức thư từ cõi mơ
// ============================================================================
/* const EtherealLetter = () => {
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMessage = async () => {
      try {
        const res = await api.get('/messages/random');
        if (res.success && res.data) {
          setMessage(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch ethereal message:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMessage();
  }, []);

  if (loading || !message) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 2.2, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-md mx-auto mt-12 mb-8 px-6"
    >
      <div className="relative group p-8 rounded-[2rem] bg-white/[0.03] backdrop-blur-3xl border border-white/10 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)] overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
          <Quote size={60} className="text-purple-300" />
        </div>

        <div className="relative space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-purple-500/10 border border-purple-500/20">
              <Sparkles size={16} className="text-purple-300 animate-pulse" />
            </div>
            <span className="text-[10px] uppercase tracking-[0.4em] text-purple-200/40 font-light">Ethereal Resonance</span>
          </div>

          <p className="text-lg md:text-xl text-purple-100/90 font-light leading-relaxed italic text-center">
            "{message.content}"
          </p>

          {message.author && (
            <div className="text-right pt-2">
              <span className="text-[11px] text-white/20 tracking-widest uppercase">— {message.author} —</span>
            </div>
          )}
        </div>

        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-purple-500/10 blur-[50px] rounded-full pointer-events-none" />
      </div>
    </motion.div>
  );
};
 */


// ============================================================================
// MAIN COMPONENT - Cổng vào thế giới nội tâm
// ============================================================================
const InnerWorldLanding = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showAIExperience, setShowAIExperience] = useState(false);
  const audioRef = useRef(null);

  // Smooth mouse parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { damping: 30, stiffness: 100 });
  const smoothMouseY = useSpring(mouseY, { damping: 30, stiffness: 100 });

  // Detect mobile with matchMedia for better performance/stability
  useEffect(() => {
    const media = window.matchMedia('(max-width: 768px)');
    const updateMobile = () => setIsMobile(media.matches);

    updateMobile(); // Initial check

    // Modern browsers
    if (media.addEventListener) {
      media.addEventListener('change', updateMobile);
      return () => media.removeEventListener('change', updateMobile);
    } else {
      // Fallback
      media.addListener(updateMobile);
      return () => media.removeListener(updateMobile);
    }
  }, []);

  // Mouse parallax
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isMobile) {
        const x = (e.clientX / window.innerWidth - 0.5) * 40;
        const y = (e.clientY / window.innerHeight - 0.5) * 40;
        mouseX.set(x);
        mouseY.set(y);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isMobile, mouseX, mouseY]);

  // Audio
  useEffect(() => {
    audioRef.current = new Audio('https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3');
    audioRef.current.loop = true;
    audioRef.current.volume = 0.35;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleMusic = useCallback(() => {
    if (musicPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(console.error);
    }
    setMusicPlaying(!musicPlaying);
  }, [musicPlaying]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-transparent font-serif">
      <SecretLogin />

      {/* ====== BASE GRADIENTS (Modified for Cosmic Theme transparency) ====== */}
      {/* <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a1a] via-[#1a1230] to-[#0d0820]" /> */}
      <div className="absolute inset-0 bg-gradient-to-t from-cosmic-deep/90 via-transparent to-cosmic-deep/40" />
      {/* <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(10,10,26,0.8)_70%,rgba(10,10,26,1)_100%)]" /> */}

      {/* ====== ANIMATED ORBS ====== */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full opacity-20 will-change-transform"
          style={{
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 70%)',
            filter: isMobile ? 'blur(30px)' : 'blur(60px)',
            x: smoothMouseX,
            y: smoothMouseY
          }}
          animate={{
            scale: isMobile ? 1 : [1, 1.3, 1],
            opacity: [0.15, 0.25, 0.15]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-1/3 right-1/4 w-[500px] h-[500px] rounded-full opacity-15 will-change-transform"
          style={{
            background: 'radial-gradient(circle, rgba(99, 102, 241, 0.3) 0%, transparent 70%)',
            filter: isMobile ? 'blur(30px)' : 'blur(60px)',
            x: useSpring(mouseX.get() * -0.5),
            y: useSpring(mouseY.get() * -0.5)
          }}
          animate={{
            scale: isMobile ? 1 : [1, 1.4, 1],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />
        <motion.div
          className="absolute top-1/2 right-1/3 w-[400px] h-[400px] rounded-full opacity-10 will-change-transform"
          style={{
            background: 'radial-gradient(circle, rgba(167, 139, 250, 0.3) 0%, transparent 70%)',
            filter: isMobile ? 'blur(25px)' : 'blur(50px)'
          }}
          animate={{
            scale: isMobile ? 1 : [1, 1.5, 1],
            opacity: [0.08, 0.15, 0.08],
            x: isMobile ? 0 : [0, 50, 0],
            y: isMobile ? 0 : [0, -30, 0]
          }}
          transition={{
            ease: "easeInOut",
            delay: 4
          }}
        />
      </div>

      {/* ====== ATMOSPHERIC EFFECTS ====== */}
      <StarField key={isMobile ? 'star-m' : 'star-d'} isMobile={isMobile} />
      {!isMobile && <ShootingStars />}
      <FloatingParticles key={isMobile ? 'particle-m' : 'particle-d'} isMobile={isMobile} />
      <AuroraEffect isMobile={isMobile} />


      {/* ====== MYSTICAL VIGNETTE ====== */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute bottom-0 right-0 w-1/2 h-3/4"
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 0.2, x: 0 }}
          transition={{ delay: 1.5, duration: 2.5 }}
        >
          <div className="absolute bottom-0 right-0 w-full h-full bg-gradient-to-tl from-purple-900/40 via-purple-800/10 to-transparent blur-3xl" />
          <div className="absolute bottom-0 right-16 w-3/4 h-5/6 bg-gradient-to-t from-indigo-800/30 via-purple-900/15 to-transparent blur-2xl rounded-t-full" />
        </motion.div>

        <motion.div
          className="absolute top-0 left-0 w-1/2 h-1/2"
          initial={{ opacity: 0, x: -100 }}
          animate={{ opacity: 0.15, x: 0 }}
          transition={{ delay: 1.8, duration: 2.5 }}
        >
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-600/30 via-violet-700/10 to-transparent blur-3xl" />
        </motion.div>
      </div>

      {/* ====== MAIN CONTENT ====== */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-18">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-6xl w-full text-center space-y-8 sm:space-y-12 lg:space-y-20"
        >
          {/* ====== WELCOME BADGE ====== */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 1.2, type: "spring" }}
            className="inline-block"
          >
            <div className="relative group cursor-default">
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-purple-500/30 via-indigo-500/30 to-purple-500/30 blur-2xl rounded-full"
                animate={{
                  scale: [1, 1.1, 1],
                  opacity: [0, 0.3, 0]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              <div className={`relative px-5 sm:px-7 py-2.5 sm:py-3 rounded-full border border-purple-300/30 ${isMobile ? 'bg-purple-900/80' : 'bg-gradient-to-r from-purple-900/30 via-indigo-900/30 to-purple-900/30 backdrop-blur-2xl'} shadow-lg shadow-purple-900/20`}>
                <span className="text-xs sm:text-sm md:text-base text-purple-200/80 font-light tracking-[0.15em]">
                  {t.landing.welcome}
                </span>
              </div>
            </div>
          </motion.div>

          {/* ====== MAIN TITLE ====== */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1.5 }}
            className="relative"
          >
            <motion.h1
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-extralight leading-tight tracking-wide px-4"
              animate={isMobile ? { opacity: 1 } : {
                textShadow: [
                  '0 0 40px rgba(167, 139, 250, 0.3)',
                  '0 0 60px rgba(167, 139, 250, 0.5)',
                  '0 0 40px rgba(167, 139, 250, 0.3)',
                ]
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-indigo-100 to-purple-200 relative z-10">
                {t.landing.title}
              </span>
              {!isMobile && (
                <span className="absolute inset-0 text-transparent bg-clip-text bg-gradient-to-r from-purple-400/50 via-indigo-300/50 to-purple-400/50 blur-2xl">
                  {t.landing.title}
                </span>
              )}
            </motion.h1>
          </motion.div>

          {/* ====== SUBTITLE ====== */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 1.5 }}
            className="text-base sm:text-lg md:text-xl lg:text-2xl text-purple-200/70 font-light tracking-wide max-w-3xl mx-auto leading-relaxed px-4"
          >
            {t.landing.subtext}
          </motion.p>

          <EtherealLetter isMobile={isMobile} />


          {/* ====== CTA & SCROLL ====== */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 1.2 }}
            className="pt-2 sm:pt-2 lg:pt-4 space-y-6 sm:space-y-8"
          >
            {/* CTA BUTTON */}
            <motion.button
              whileHover={isMobile ? {} : { scale: 1.05, y: -3 }}
              whileTap={isMobile ? {} : { scale: 0.97 }}
              onClick={() => navigate('/inner-world')}
              className={`group relative px-10 sm:px-14 lg:px-20 py-5 sm:py-6 lg:py-7 rounded-full overflow-hidden ${isMobile ? '' : 'transition-all duration-700'}`}
            >
              {/* Background layers */}
              <div className={`absolute inset-0 ${isMobile ? 'bg-purple-900/90' : 'bg-gradient-to-r from-purple-900/50 via-indigo-900/50 to-purple-900/50 backdrop-blur-2xl'}`} />
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-indigo-500/30 to-purple-500/0"
                initial={{ opacity: 0, x: '-100%' }}
                whileHover={isMobile ? {} : { opacity: 1, x: '100%' }}
                transition={{ duration: 1.5 }}
              />
              <div className={`absolute inset-0 border border-purple-300/40 rounded-full ${isMobile ? '' : 'group-hover:border-purple-300/60 transition-all duration-700'}`} />

              {/* Content */}
              <span className="relative z-10 flex items-center justify-center gap-3 sm:gap-4 text-purple-100 tracking-[0.25em] uppercase text-xs sm:text-sm font-light">
                {t.landing.cta}
                <motion.svg
                  className="w-4 h-4 sm:w-5 sm:h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  animate={isMobile ? {} : { y: [0, 4, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </motion.svg>
              </span>

              {/* Glow effect - Disabled on mobile */}
              {!isMobile && (
                <motion.div
                  className="absolute inset-0 rounded-full blur-2xl bg-gradient-to-r from-purple-500/30 via-indigo-500/30 to-purple-500/30 scale-150"
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: 0.7 }}
                />
              )}
            </motion.button>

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

            {/* SCROLL INDICATOR */}
            <ScrollIndicator isMobile={isMobile} />
          </motion.div>



        </motion.div>
      </div>

      {/* ====== MUSIC CONTROL ====== */}
      <MusicIndicator isPlaying={musicPlaying} onClick={toggleMusic} isMobile={isMobile} />

      {/* ====== DECORATIVE ELEMENTS ====== */}
      <DecorativeCorners isMobile={isMobile} />

      {/* ====== GRAIN TEXTURE ====== */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.02] mix-blend-overlay hidden md:block">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat',
          }}
        />
      </div>

      {/* AI Experience Modal */}
      <AnimatePresence>
        {showAIExperience && (
          <MessageExperience onClose={() => setShowAIExperience(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default InnerWorldLanding;