import React, { lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import InnerWorldLanding from "./components/InnerWorldLanding";
import IntroInnerWorld from "./components/IntroInnerWorld";
import EmotionalUniverse from "./components/EmotionalUniverse";
import MemoryReader from "./components/MemoryReader";
import InteractiveSnow from "./components/InteractiveSnow";
import CMSOverlay from "./components/CMSOverlay";
import CosmicBackground from "./components/CosmicBackground";
import PostCreator from "./components/PostCreator";
import MemoryArchive from "./components/MemoryArchive"; // Added this import
import api from "./services/api";
import { LanguageProvider, useLanguage } from "./contexts/LanguageContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { CloudRain, Moon, Flower, Flame, Sparkles as SparklesIcon } from 'lucide-react';

const MOOD_ICON_MAP = {
  'CloudRain': CloudRain,
  'Moon': Moon,
  'Flower': Flower,
  'Flame': Flame,
  'Sparkles': SparklesIcon
};

// Lazy loading pages
const LoginPage = lazy(() => import('./pages/LoginPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050510] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <svg className="animate-spin h-8 w-8 text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span className="text-white/20 animate-pulse font-mono text-sm tracking-widest uppercase">Verifying Access...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const LanguageSwitcher = () => {
  const { language, setLanguage } = useLanguage();
  const location = useLocation();
  const { isCreator } = useAuth();

  // Hide switcher on login/admin pages
  if (location.pathname === '/login' || location.pathname === '/admin') return null;

  return (
    <div className={`fixed top-8 right-8 z-50 transition-all duration-500 ${isCreator ? 'translate-y-20 scale-90 opacity-50' : ''}`}>
      <button
        onClick={() => setLanguage(language === 'en' ? 'vi' : 'en')}
        className="px-4 py-2 border border-purple-300/20 rounded-full font-light text-sm backdrop-blur-md bg-white/5 hover:bg-white/10 transition-all duration-300 text-purple-200/80 flex items-center gap-2 cursor-pointer"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        <span className={language === 'en' ? 'text-white font-medium' : 'opacity-50'}>EN</span>
        <span className="opacity-30">/</span>
        <span className={language === 'vi' ? 'text-white font-medium' : 'opacity-50'}>VI</span>
      </button>
    </div>
  );
};

// Main Landing Page (The Gate)
const LandingPage = () => (
  <motion.div
    initial={{ opacity: 0, scale: 0.98 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 1.02 }}
    transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
    className="w-full bg-transparent"
  >
    <InnerWorldLanding />
  </motion.div>
);

// Inner World Page (The Content)
const InnerWorldPage = () => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 1.05 }}
    transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
    className="w-full bg-transparent"
  >
    <IntroInnerWorld />
    <EmotionalUniverse />
  </motion.div>
);

const AppContent = () => {
  const { loading, isCreator } = useAuth();
  const location = useLocation();
  const [isPostCreatorOpen, setIsPostCreatorOpen] = React.useState(false);
  const [editPostData, setEditPostData] = React.useState(null);
  const [globalMoods, setGlobalMoods] = React.useState([{ id: 'all', label: 'Tất cả', icon: '✨' }]);

  React.useEffect(() => {
    const fetchMoods = async () => {
      try {
        const res = await api.get('/moods');
        if (res.success) {
          const mapped = res.data.map(m => ({
            id: m.id,
            label: m.name,
            icon: MOOD_ICON_MAP[m.icon_name] || SparklesIcon,
            color: m.color_code
          }));
          setGlobalMoods([{ id: 'all', label: 'Tất cả', icon: '✨' }, ...mapped]);
        }
      } catch (err) { console.error("Global Moods failed:", err); }
    };
    if (isCreator) fetchMoods();
  }, [isCreator]);

  React.useEffect(() => {
    const handleTriggerNew = () => {
      setEditPostData(null);
      setIsPostCreatorOpen(true);
    };
    const handleTriggerEdit = (e) => {
      setEditPostData(e.detail);
      setIsPostCreatorOpen(true);
    };
    window.addEventListener('soul-trigger-new-post', handleTriggerNew);
    window.addEventListener('soul-trigger-edit-post', handleTriggerEdit);
    return () => {
      window.removeEventListener('soul-trigger-new-post', handleTriggerNew);
      window.removeEventListener('soul-trigger-edit-post', handleTriggerEdit);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050510] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <svg className="animate-spin h-8 w-8 text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span className="text-white/20 animate-pulse font-mono text-sm tracking-widest uppercase">Initializing Soul Fragment...</span>
        </div>
      </div>
    );
  }

  // Don't render cosmic background/snow on admin or login pages
  const isSpecialPage = location.pathname === '/login' || location.pathname === '/admin';

  return (
    <>
      {!isSpecialPage && <CosmicBackground />}
      <CMSOverlay />
      {!isSpecialPage && <InteractiveSnow />}
      {!isSpecialPage && <LanguageSwitcher />}

      <AnimatePresence>
        {isPostCreatorOpen && (
          <PostCreator
            isOpen={isPostCreatorOpen}
            onClose={() => { setIsPostCreatorOpen(false); setEditPostData(null); }}
            onRefresh={() => { }} // Refresh is handled via events now
            moods={globalMoods}
            editData={editPostData}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <Suspense fallback={
          <div className="min-h-screen bg-[#050510] flex items-center justify-center text-white/20 animate-pulse font-mono text-sm tracking-widest">
            CONNECTING NEURAL PATHWAYS...
          </div>
        }>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/inner-world" element={<InnerWorldPage />} />
            <Route path="/archive" element={<MemoryArchive />} />
            <Route path="/memory/:id" element={<MemoryReader />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin" element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AnimatePresence>
    </>
  );
};

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <LanguageProvider>
          <AppContent />
        </LanguageProvider>
      </AuthProvider>
    </Router>
  )
}