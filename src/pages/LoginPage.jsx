import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Lock, ArrowRight, User, AlertCircle, Eye, EyeOff, Fingerprint, Shield, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// ─── Animated Particles Canvas ────────────────────────────
const ParticleField = () => {
    const canvasRef = useRef(null);
    const animationRef = useRef(null);
    const particlesRef = useRef([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        // Create particles
        const count = 80;
        particlesRef.current = Array.from({ length: count }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            size: Math.random() * 2 + 0.5,
            opacity: Math.random() * 0.5 + 0.1,
            pulse: Math.random() * Math.PI * 2,
            pulseSpeed: Math.random() * 0.02 + 0.005,
            hue: Math.random() > 0.7 ? 280 : Math.random() > 0.5 ? 250 : 220,
        }));

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particlesRef.current.forEach((p, i) => {
                p.x += p.vx;
                p.y += p.vy;
                p.pulse += p.pulseSpeed;

                // Wrap around
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;

                const currentOpacity = p.opacity * (0.5 + 0.5 * Math.sin(p.pulse));

                // Glow
                const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4);
                gradient.addColorStop(0, `hsla(${p.hue}, 80%, 75%, ${currentOpacity})`);
                gradient.addColorStop(1, `hsla(${p.hue}, 80%, 75%, 0)`);
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * 4, 0, Math.PI * 2);
                ctx.fill();

                // Core
                ctx.fillStyle = `hsla(${p.hue}, 90%, 85%, ${currentOpacity * 1.5})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();

                // Connect nearby particles with lines
                for (let j = i + 1; j < particlesRef.current.length; j++) {
                    const p2 = particlesRef.current[j];
                    const dx = p.x - p2.x;
                    const dy = p.y - p2.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 120) {
                        ctx.strokeStyle = `hsla(270, 60%, 70%, ${0.05 * (1 - dist / 120)})`;
                        ctx.lineWidth = 0.5;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.stroke();
                    }
                }
            });

            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resize);
            if (animationRef.current) cancelAnimationFrame(animationRef.current);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="absolute inset-0 pointer-events-none"
            style={{ opacity: 0.6 }}
        />
    );
};

// ─── Sacred Geometry Rings ────────────────────────────────
const SacredGeometry = () => (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        {/* Outer ring */}
        <div
            className="absolute w-[600px] h-[600px] rounded-full border border-purple-500/[0.06] animate-spin-slow"
            style={{ animationDuration: '60s' }}
        >
            {[...Array(12)].map((_, i) => (
                <div
                    key={i}
                    className="absolute w-1.5 h-1.5 rounded-full bg-purple-400/20"
                    style={{
                        top: '50%',
                        left: '50%',
                        transform: `rotate(${i * 30}deg) translateY(-300px) translate(-50%, -50%)`,
                    }}
                />
            ))}
        </div>

        {/* Middle ring */}
        <div
            className="absolute w-[440px] h-[440px] rounded-full border border-indigo-400/[0.08]"
            style={{ animation: 'spin-slow-reverse 45s linear infinite' }}
        >
            {[...Array(8)].map((_, i) => (
                <div
                    key={i}
                    className="absolute w-2 h-2 rounded-full bg-indigo-400/15"
                    style={{
                        top: '50%',
                        left: '50%',
                        transform: `rotate(${i * 45}deg) translateY(-220px) translate(-50%, -50%)`,
                    }}
                />
            ))}
        </div>

        {/* Inner ring */}
        <div
            className="absolute w-[280px] h-[280px] rounded-full border border-violet-300/[0.1] animate-spin-slow"
            style={{ animationDuration: '30s' }}
        >
            {[...Array(6)].map((_, i) => (
                <div
                    key={i}
                    className="absolute"
                    style={{
                        top: '50%',
                        left: '50%',
                        transform: `rotate(${i * 60}deg) translateY(-140px) translate(-50%, -50%)`,
                    }}
                >
                    <div className="w-1 h-1 rounded-full bg-violet-300/30 animate-pulse" style={{ animationDelay: `${i * 0.5}s` }} />
                </div>
            ))}
        </div>

        {/* Metatron lines */}
        <svg className="absolute w-[500px] h-[500px] opacity-[0.03]" viewBox="0 0 500 500" style={{ animation: 'spin-slow-reverse 80s linear infinite' }}>
            {[0, 60, 120, 180, 240, 300].map((angle, i) => {
                const x1 = 250 + 200 * Math.cos((angle * Math.PI) / 180);
                const y1 = 250 + 200 * Math.sin((angle * Math.PI) / 180);
                const x2 = 250 + 200 * Math.cos(((angle + 180) * Math.PI) / 180);
                const y2 = 250 + 200 * Math.sin(((angle + 180) * Math.PI) / 180);
                return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(167, 139, 250, 0.8)" strokeWidth="0.5" />;
            })}
            <circle cx="250" cy="250" r="100" fill="none" stroke="rgba(167, 139, 250, 0.4)" strokeWidth="0.5" />
            <circle cx="250" cy="250" r="200" fill="none" stroke="rgba(167, 139, 250, 0.3)" strokeWidth="0.5" />
        </svg>
    </div>
);

// ─── Rune Symbols ─────────────────────────────────────────
const RuneSymbols = () => {
    const runes = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᚺ', 'ᚾ', 'ᛁ', 'ᛃ'];
    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {runes.map((rune, i) => (
                <div
                    key={i}
                    className="absolute text-purple-300/[0.04] font-serif select-none"
                    style={{
                        fontSize: `${20 + Math.random() * 20}px`,
                        left: `${5 + Math.random() * 90}%`,
                        top: `${5 + Math.random() * 90}%`,
                        animation: `breathe ${6 + Math.random() * 8}s ease-in-out infinite`,
                        animationDelay: `${Math.random() * 5}s`,
                    }}
                >
                    {rune}
                </div>
            ))}
        </div>
    );
};

// ─── Login Success Portal Animation ──────────────────────
const PortalEffect = ({ active }) => {
    if (!active) return null;
    return (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
            <div className="absolute inset-0 bg-[#050510] animate-fade-in-slow" style={{ animationDuration: '0.8s' }} />
            <div className="relative">
                {/* Expanding ring */}
                <div className="w-4 h-4 rounded-full bg-purple-500 animate-ping" />
                <div
                    className="absolute inset-0 rounded-full"
                    style={{
                        background: 'radial-gradient(circle, rgba(167,139,250,0.6), transparent 70%)',
                        animation: 'portal-expand 1.2s ease-out forwards',
                    }}
                />
            </div>
        </div>
    );
};


// ═══════════════════════════════════════════════════════════
// ███ MAIN LOGIN PAGE ██████████████████████████████████████
// ═══════════════════════════════════════════════════════════

const LoginPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [portalActive, setPortalActive] = useState(false);
    const [focusedField, setFocusedField] = useState(null);
    const [loginSuccess, setLoginSuccess] = useState(false);
    const [mounted, setMounted] = useState(false);
    const navigate = useNavigate();
    const { login, isAuthenticated } = useAuth();

    useEffect(() => {
        setMounted(true);
        if (isAuthenticated) {
            navigate('/admin', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setFieldErrors({});

        const result = await login(username, password);

        if (result.success) {
            setLoginSuccess(true);
            setPortalActive(true);
            // Delay navigation for portal animation
            setTimeout(() => {
                navigate('/admin', { replace: true });
            }, 1200);
        } else {
            if (result.errors && result.errors.length > 0) {
                const errors = {};
                result.errors.forEach(err => {
                    errors[err.field] = err.message;
                });
                setFieldErrors(errors);
            } else {
                setError(result.message || 'Access sequence failed.');
            }
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center bg-[#030308] overflow-hidden">

            {/* ─── Deep Space Background ────────────────────── */}
            <div className="absolute inset-0">
                {/* Multi-layer nebula gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#02020a] via-[#080516] to-[#030308]" />
                <div className="absolute inset-0 bg-gradient-to-tl from-indigo-950/20 via-transparent to-purple-950/10" />

                {/* Noise texture */}
                <div className="absolute inset-0 opacity-[0.015]"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.5'/%3E%3C/svg%3E")`,
                        backgroundSize: '128px 128px',
                    }}
                />

                {/* Breathing nebula orbs */}
                <div className="absolute top-[-15%] left-[-8%] w-[45%] h-[45%] rounded-full bg-purple-600/[0.07] blur-[120px]"
                    style={{ animation: 'breathe 12s ease-in-out infinite' }} />
                <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-indigo-600/[0.06] blur-[100px]"
                    style={{ animation: 'breathe 15s ease-in-out infinite', animationDelay: '4s' }} />
                <div className="absolute top-[40%] left-[60%] w-[25%] h-[25%] rounded-full bg-violet-500/[0.04] blur-[80px]"
                    style={{ animation: 'breathe 10s ease-in-out infinite', animationDelay: '2s' }} />
            </div>

            {/* ─── Canvas Particles ─────────────────────────── */}
            <ParticleField />

            {/* ─── Sacred Geometry ──────────────────────────── */}
            <SacredGeometry />

            {/* ─── Rune Symbols ─────────────────────────────── */}
            <RuneSymbols />

            {/* ─── Portal Effect (on success) ──────────────── */}
            <PortalEffect active={portalActive} />

            {/* ═══════════════════════════════════════════════ */}
            {/* ████ LOGIN CARD ██████████████████████████████ */}
            {/* ═══════════════════════════════════════════════ */}
            <div
                className={`relative z-10 w-full max-w-[400px] mx-4 transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                    } ${loginSuccess ? 'scale-95 opacity-0' : ''}`}
                style={{ transitionDelay: '200ms' }}
            >
                {/* Card glow backdrop */}
                <div className="absolute -inset-[1px] rounded-[28px] bg-gradient-to-b from-purple-500/20 via-transparent to-indigo-500/10 opacity-60 blur-sm pointer-events-none" />

                {/* Main Card */}
                <div className="relative p-8 sm:p-10 bg-white/[0.03] backdrop-blur-2xl border border-white/[0.08] rounded-[28px] shadow-[0_32px_64px_rgba(0,0,0,0.5)]">

                    {/* ─── Header / Sigil ──────────────────────── */}
                    <div className="mb-10 text-center">
                        {/* Portal Sigil */}
                        <div className="relative w-20 h-20 mx-auto mb-6">
                            {/* Outer glow ring */}
                            <div className={`absolute inset-0 rounded-full transition-all duration-700 ${focusedField ? 'animate-radial-pulse' : ''}`} />

                            {/* Rotating border */}
                            <div className="absolute inset-0 rounded-full animate-spin-slow"
                                style={{
                                    animationDuration: '8s',
                                    background: 'conic-gradient(from 0deg, transparent 0%, rgba(167,139,250,0.3) 25%, transparent 50%, rgba(139,92,246,0.2) 75%, transparent 100%)',
                                    mask: 'radial-gradient(circle, transparent 60%, black 61%, black 100%)',
                                    WebkitMask: 'radial-gradient(circle, transparent 60%, black 61%, black 100%)',
                                }}
                            />

                            {/* Inner circle */}
                            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-purple-900/40 to-indigo-900/40 border border-purple-400/10 flex items-center justify-center backdrop-blur-xl">
                                <Fingerprint
                                    className={`w-8 h-8 transition-all duration-500 ${focusedField
                                        ? 'text-purple-300 drop-shadow-[0_0_12px_rgba(167,139,250,0.5)]'
                                        : 'text-purple-400/40'
                                        }`}
                                />
                            </div>

                            {/* Cardinal dots */}
                            {[0, 90, 180, 270].map((angle, i) => (
                                <div
                                    key={i}
                                    className={`absolute w-1 h-1 rounded-full transition-all duration-500 ${focusedField ? 'bg-purple-400/60' : 'bg-purple-400/20'
                                        }`}
                                    style={{
                                        top: '50%',
                                        left: '50%',
                                        transform: `rotate(${angle}deg) translateY(-38px) translate(-50%, -50%)`,
                                    }}
                                />
                            ))}
                        </div>

                        {/* Title */}
                        <h2 className="text-xl font-light text-white tracking-[0.25em] uppercase"
                            style={{ fontFamily: "'Cinzel', 'Playfair Display', serif" }}
                        >
                            The Gateway
                        </h2>
                        <p className="text-[10px] text-white/25 mt-2 tracking-[0.3em] uppercase font-light">
                            Initiate authentication sequence
                        </p>

                        {/* Decorative line */}
                        <div className="flex items-center justify-center gap-3 mt-4">
                            <div className="w-12 h-px bg-gradient-to-r from-transparent to-purple-500/30" />
                            <div className="w-1 h-1 rounded-full bg-purple-400/30" />
                            <div className="w-12 h-px bg-gradient-to-l from-transparent to-purple-500/30" />
                        </div>
                    </div>

                    {/* ─── Form ─────────────────────────────────── */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Username Field */}
                        <div className="relative group" id="login-username-group">
                            <div className={`absolute -inset-px rounded-2xl transition-all duration-500 pointer-events-none ${focusedField === 'username'
                                ? 'bg-gradient-to-r from-purple-500/20 to-indigo-500/20 opacity-100 blur-[2px]'
                                : fieldErrors.username
                                    ? 'bg-gradient-to-r from-red-500/20 to-red-500/20 opacity-100 blur-[2px]'
                                    : 'opacity-0'
                                }`} />
                            <div className="relative flex items-center">
                                <User className={`absolute left-4 w-4 h-4 transition-all duration-300 pointer-events-none ${focusedField === 'username' ? 'text-purple-300/60' : 'text-white/15'
                                    }`} />
                                <input
                                    id="login-username"
                                    type="text"
                                    value={username}
                                    onChange={(e) => { setUsername(e.target.value); setFieldErrors(prev => ({ ...prev, username: null })); }}
                                    onFocus={() => setFocusedField('username')}
                                    onBlur={() => setFocusedField(null)}
                                    placeholder="Identity"
                                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-2xl pl-12 pr-4 py-3.5 text-white/90 placeholder-white/15 focus:outline-none focus:border-purple-500/40 transition-all duration-300 tracking-[0.15em] text-sm"
                                    autoFocus
                                    autoComplete="username"
                                />
                            </div>
                            {fieldErrors.username && (
                                <p className="text-red-400/80 text-[10px] font-mono mt-1.5 ml-1 tracking-wider">{fieldErrors.username}</p>
                            )}
                        </div>

                        {/* Password Field */}
                        <div className="relative group" id="login-password-group">
                            <div className={`absolute -inset-px rounded-2xl transition-all duration-500 pointer-events-none ${focusedField === 'password'
                                ? 'bg-gradient-to-r from-purple-500/20 to-indigo-500/20 opacity-100 blur-[2px]'
                                : fieldErrors.password
                                    ? 'bg-gradient-to-r from-red-500/20 to-red-500/20 opacity-100 blur-[2px]'
                                    : 'opacity-0'
                                }`} />
                            <div className="relative flex items-center">
                                <Shield className={`absolute left-4 w-4 h-4 transition-all duration-300 pointer-events-none ${focusedField === 'password' ? 'text-purple-300/60' : 'text-white/15'
                                    }`} />
                                <input
                                    id="login-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => { setPassword(e.target.value); setFieldErrors(prev => ({ ...prev, password: null })); }}
                                    onFocus={() => setFocusedField('password')}
                                    onBlur={() => setFocusedField(null)}
                                    placeholder="Secret Key"
                                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-2xl pl-12 pr-12 py-3.5 text-white/90 placeholder-white/15 focus:outline-none focus:border-purple-500/40 transition-all duration-300 tracking-[0.15em] text-sm"
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 text-white/15 hover:text-white/40 transition-colors duration-300"
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            {fieldErrors.password && (
                                <p className="text-red-400/80 text-[10px] font-mono mt-1.5 ml-1 tracking-wider">{fieldErrors.password}</p>
                            )}
                        </div>

                        {/* General Error */}
                        {error && (
                            <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-500/[0.08] border border-red-500/15 animate-fade-in-up" style={{ animationDuration: '0.3s' }}>
                                <AlertCircle className="w-4 h-4 text-red-400/80 shrink-0" />
                                <span className="text-red-400/80 text-xs tracking-wider">{error}</span>
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            id="login-submit"
                            type="submit"
                            disabled={loading || !username || !password}
                            className="relative w-full overflow-hidden mt-8 group disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            {/* Button glow */}
                            <div className={`absolute inset-0 rounded-2xl transition-all duration-500 ${!loading && username && password
                                ? 'bg-gradient-to-r from-purple-600/30 to-indigo-600/30 group-hover:from-purple-600/50 group-hover:to-indigo-600/50'
                                : 'bg-white/5'
                                }`} />

                            {/* Button border */}
                            <div className="absolute inset-0 rounded-2xl border border-white/[0.08] group-hover:border-purple-400/30 transition-all duration-500" />

                            {/* Button content */}
                            <div className="relative px-6 py-4 flex items-center justify-center gap-3">
                                {loading ? (
                                    <div className="flex items-center gap-3">
                                        <div className="relative w-5 h-5">
                                            <div className="absolute inset-0 rounded-full border-2 border-purple-400/20" />
                                            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-purple-400 animate-spin" />
                                        </div>
                                        <span className="text-purple-200/70 text-xs tracking-[0.2em] uppercase">Decrypting...</span>
                                    </div>
                                ) : (
                                    <>
                                        <Zap className="w-4 h-4 text-purple-300/70 group-hover:text-purple-200 transition-colors" />
                                        <span className="text-white/80 text-xs tracking-[0.25em] uppercase group-hover:text-white transition-colors">
                                            Open Portal
                                        </span>
                                        <ArrowRight className="w-4 h-4 text-white/40 group-hover:text-purple-300 group-hover:translate-x-1 transition-all duration-300" />
                                    </>
                                )}
                            </div>
                        </button>
                    </form>

                    {/* ─── Footer ───────────────────────────────── */}
                    <div className="mt-10 text-center space-y-4">
                        {/* Decorative line */}
                        <div className="flex items-center justify-center gap-3">
                            <div className="w-16 h-px bg-gradient-to-r from-transparent to-white/[0.06]" />
                            <Lock className="w-3 h-3 text-white/10" />
                            <div className="w-16 h-px bg-gradient-to-l from-transparent to-white/[0.06]" />
                        </div>

                        <a
                            href="/"
                            className="inline-block text-[10px] text-white/15 hover:text-white/40 transition-colors duration-500 tracking-[0.3em] uppercase"
                        >
                            Return to Surface
                        </a>
                    </div>
                </div>
            </div>

            {/* ─── Corner Decorations ──────────────────────── */}
            <div className="fixed top-6 left-6 text-[8px] text-white/[0.06] tracking-[0.3em] uppercase font-mono select-none">
                SYS.AUTH.v2.7
            </div>
            <div className="fixed bottom-6 right-6 text-[8px] text-white/[0.06] tracking-[0.3em] uppercase font-mono select-none">
                ENCRYPTED CHANNEL
            </div>
            <div className="fixed top-6 right-6 flex items-center gap-2 select-none">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/30 animate-pulse" />
                <span className="text-[8px] text-white/[0.08] tracking-[0.3em] uppercase font-mono">SECURE</span>
            </div>

            {/* ─── Extra CSS ───────────────────────────────── */}
            <style>{`
                @keyframes portal-expand {
                    0% { width: 4px; height: 4px; opacity: 1; }
                    100% { width: 300vw; height: 300vw; opacity: 0; }
                }
            `}</style>
        </div>
    );
};

export default LoginPage;
