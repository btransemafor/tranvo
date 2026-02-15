import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useLanguage } from '../contexts/LanguageContext';

const cn = (...inputs) => twMerge(clsx(inputs));

// --- Center Sun (ALL) ---
const CenterSun = ({ mood, isActive, onClick }) => (
  <div
    className="absolute z-20 cursor-pointer"
    style={{ left: '50%', top: '50%' }}
    onClick={() => onClick(mood.id)}
  >
    {/* offset so the CIRCLE center is at 50%/50% (icon is 80/96px, label hangs below) */}
    <div className="flex flex-col items-center" style={{ transform: 'translate(-50%, -50%)' }}>
      <div className="relative flex items-center justify-center">
        <motion.div
          animate={isActive
            ? { scale: [1, 1.5, 1], opacity: [0.15, 0.45, 0.15] }
            : { scale: 1, opacity: 0.05 }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className={cn(
            'absolute w-32 h-32 sm:w-40 sm:h-40 rounded-full blur-[30px]',
            isActive ? 'bg-amber-400/50' : 'bg-indigo-400/20',
          )}
        />
        <motion.div
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className={cn(
            'relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center border-2 transition-all duration-700 backdrop-blur-md',
            isActive
              ? 'bg-amber-500/20 border-amber-300/60 shadow-[0_0_40px_rgba(251,191,36,0.35),0_0_80px_rgba(251,191,36,0.15)]'
              : 'bg-white/[0.04] border-white/10 hover:border-white/25 hover:bg-white/[0.06]',
          )}
        >
          <span className={cn('text-2xl sm:text-3xl transition-all duration-500', isActive ? 'drop-shadow-[0_0_15px_rgba(251,191,36,0.8)]' : 'opacity-50')}>
            {mood.icon}
          </span>
        </motion.div>
      </div>
      <motion.span
        animate={{ opacity: isActive ? 1 : 0.4 }}
        className={cn(
          'mt-2 text-[10px] sm:text-xs tracking-[0.35em] uppercase font-serif italic transition-all duration-500',
          isActive ? 'text-amber-100' : 'text-white/40',
        )}
      >
        {mood.label}
      </motion.span>
      {isActive && (
        <motion.div layoutId="activeDot" className="w-1 h-1 bg-amber-400 rounded-full mt-1.5 shadow-[0_0_10px_#fbbf24]" />
      )}
    </div>
  </div>
);

// --- Orbiting Planet ---
const OrbitPlanet = ({ mood, isActive, onClick, angle, orbitRadius, index }) => {
  const x = Math.cos((angle * Math.PI) / 180) * orbitRadius;
  const y = Math.sin((angle * Math.PI) / 180) * orbitRadius;

  const shapes = [
    '45% 55% 65% 35% / 45% 50% 55% 45%',
    '50% 50% 35% 65% / 50% 55% 45% 50%',
    '55% 45% 50% 50% / 35% 45% 55% 65%',
    '38% 62% 58% 42% / 48% 38% 62% 52%',
    '52% 48% 42% 58% / 55% 45% 50% 50%',
    '42% 58% 55% 45% / 45% 55% 48% 52%',
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="absolute z-10 cursor-pointer group"
      style={{ left: '50%', top: '50%' }}
      onClick={() => onClick(mood.id)}
    >
      <div className="flex flex-col items-center" style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}>
        <div className="relative flex items-center justify-center">
          <motion.div
            animate={isActive
              ? { scale: [1, 1.4, 1], opacity: [0.2, 0.5, 0.2] }
              : { scale: 1, opacity: 0 }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className={cn(
              'absolute w-16 h-16 sm:w-20 sm:h-20 rounded-full blur-[18px]',
              isActive ? 'bg-purple-400/40' : 'bg-indigo-500/10',
            )}
          />
          <motion.div
            style={{ borderRadius: shapes[index % shapes.length] }}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
              'relative z-10 w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center border transition-all duration-700 backdrop-blur-md overflow-hidden',
              isActive
                ? 'bg-purple-400/15 border-purple-300/40 shadow-[0_0_25px_rgba(168,85,247,0.3)]'
                : 'bg-white/[0.03] border-white/5 group-hover:border-white/20 group-hover:bg-white/[0.06]',
            )}
          >
            <div className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/p6.png')]" />
            <span className={cn(
              'text-xl sm:text-2xl transition-all duration-700',
              isActive ? 'scale-110 drop-shadow-[0_0_10px_white]' : 'opacity-25 group-hover:opacity-50 grayscale group-hover:grayscale-0',
            )}>
              {mood.icon}
            </span>
          </motion.div>
        </div>
        <motion.span
          animate={{ opacity: isActive ? 1 : 0.3 }}
          className={cn(
            'mt-2 text-[9px] sm:text-[10px] tracking-[0.25em] uppercase font-serif italic transition-all duration-500 whitespace-nowrap',
            isActive ? 'text-purple-100' : 'text-white/30 group-hover:text-white/50',
          )}
        >
          {mood.label}
        </motion.span>
        {isActive && (
          <motion.div layoutId="activePlanetDot" className="w-1 h-1 bg-purple-400 rounded-full mt-1 shadow-[0_0_8px_#a855f7]" />
        )}
      </div>
    </motion.div>
  );
};

// --- Main Component ---
const PlanetaryMoodFilter = ({ moods, activeMood, onChange, hideHeader = false }) => {
  const { t } = useLanguage();
  if (!moods || moods.length === 0) return null;
  const centerMood = moods.find(m => m.id === 'all') || moods[0];
  const orbitMoods = moods.filter(m => m.id !== 'all');

  const [radius, setRadius] = useState(165);

  useEffect(() => {
    const update = () => setRadius(window.innerWidth < 640 ? 105 : 165);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // The wrapper is a square whose side = diameter + room for labels (~90px each side)
  const side = radius * 2 + 180;

  return (
    <div className="relative w-full py-8 sm:py-14 flex flex-col items-center select-none">
      {/* Atmosphere */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-b from-indigo-950/20 via-transparent to-transparent opacity-50" />
      </div>

      {/* Header */}
      {!hideHeader && (
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} className="relative z-10 text-center mb-6 sm:mb-10 max-w-xl px-6">
          <div className="w-px h-8 bg-gradient-to-b from-transparent via-amber-500/20 to-transparent mx-auto mb-5" />
          <h2 className="text-2xl sm:text-4xl font-serif italic text-white/90 tracking-widest mb-2">{t.universe.title}</h2>
          <p className="text-[9px] sm:text-[10px] font-be uppercase tracking-[0.5em] text-white/20 leading-loose">
            {t.universe.subtitle.split('<br />').map((line, i) => (
              <React.Fragment key={i}>
                {line}
                {i < t.universe.subtitle.split('<br />').length - 1 && <br />}
              </React.Fragment>
            ))}
          </p>
        </motion.div>
      )}

      {/* ====== PLANETARY SYSTEM ====== */}
      {/* 
        This wrapper is a perfect square, centered via flex items-center on the parent.
        Every child uses absolute positioning anchored to 50%/50% so the whole
        system is perfectly centered regardless of screen width.
      */}
      <div className="relative z-10 flex-shrink-0" style={{ width: side, height: side }}>

        {/* Orbit ring (circle) */}
        <div
          className="absolute rounded-full border border-white/[0.06] pointer-events-none"
          style={{
            width: radius * 2, height: radius * 2,
            left: '50%', top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />

        {/* Rotating dashed ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
          className="absolute rounded-full border border-dashed border-white/[0.03] pointer-events-none"
          style={{
            width: radius * 2 + 24, height: radius * 2 + 24,
            left: '50%', top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />

        {/* Dashed connection lines (SVG) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
          {orbitMoods.map((mood, idx) => {
            const angle = -90 + (idx * 360) / orbitMoods.length;
            const cx = side / 2;
            const cy = side / 2;
            const ex = cx + Math.cos((angle * Math.PI) / 180) * radius;
            const ey = cy + Math.sin((angle * Math.PI) / 180) * radius;
            return (
              <line
                key={mood.id}
                x1={cx} y1={cy} x2={ex} y2={ey}
                stroke={activeMood === mood.id ? 'rgba(168,85,247,0.2)' : 'rgba(255,255,255,0.04)'}
                strokeWidth="1" strokeDasharray="4 8"
              />
            );
          })}
        </svg>

        {/* Center Sun */}
        <CenterSun mood={centerMood} isActive={activeMood === centerMood.id} onClick={onChange} />

        {/* Planets */}
        {orbitMoods.map((mood, idx) => (
          <OrbitPlanet
            key={mood.id}
            mood={mood}
            isActive={activeMood === mood.id}
            onClick={onChange}
            angle={-90 + (idx * 360) / orbitMoods.length}
            orbitRadius={radius}
            index={idx}
          />
        ))}
      </div>
    </div>
  );
};

export default PlanetaryMoodFilter;