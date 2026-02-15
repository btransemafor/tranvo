import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const LanguageContext = createContext();

const INITIAL_TRANSLATIONS = {
    en: {
        landing: {
            welcome: "WELCOME TO",
            title: "MY INNER WORLD",
            subtext: "Every word here carries a piece of my soul.",
            cta: "Step into my world",
            scroll: "scroll",
            music: { play: "Play Ambient", pause: "Pause" }
        },
        intro: {
            topLine: "A PIECE OF MY SOUL",
            heading1: "Who is dwelling",
            heading2: "in this place?",
            sub_heading: "You are now entering a private universe",
            main_heading_1: "Who",
            main_heading_2: "dwells",
            bio_1: "Beyond the screen lies a fragment of my soul. Not just code, but a symphony of logic and emotion intertwined.",
            bio_2: "Here, shadows have color and silence speaks volumes. I craft digital experiences that don't just function—they breathe.",
            bio_3: "Tread lightly, for you are walking on my dreams.",
            pill_1: "I build worlds",
            pill_2: "I design feelings",
            pill_3: "I escape reality",
            card_role: "ARCHITECT",
            card_insight: "INSIGHT",
            card_soul: "SOUL",
            signal_connected: "Connection Established",
            signal_incoming: "Incoming Signal",
            msg_resonating: "Resonating with you",
            msg_new: "1 New Message",
            btn_read_again: "Read Again",
            btn_unseal: "Unseal The Letter",
            body1: "Welcome to my sanctuary, where thoughts turn into stars and emotions weave into the cosmic fabric of life.",
            body2: "I'm Tran Vo, and this is where I keep the echoes of my journey.",
            tags: ["Mindfulness", "Creation", "Empathy", "Visual Art"],
            backgroundText: "ARCHITECT"
        },
        universe: {
            title: "The Heart's Realm",
            subtitle: "Listen to the vibrations within and touch the emotional frequency you wish to explore.",
            syncing: "Syncing feelings...",
            explore_all: "Explore All Memories",
            no_posts: "Quietude...",
            listen_trigger: "Tran wants to listen to you..."
        },
        featured: {
            label: "Featured Memory",
            loading: "Channeling memory...",
            eyebrow: "A Memory That Refuses To Fade",
            drag_tip: "Drag image up/down to adjust position",
            unseal: "Unseal this memory",
            step_inside: "Step Inside",
            explore_all: "Explore all"
        },
        letter: {
            resonance: "Ethereal Resonance",
            open: "Open Letter",
            opening: "Opening...",
            close_hint: "Close",
            unread: "1 New Message"
        }
    },
    vi: {
        landing: {
            welcome: "CHÀO MỪNG ĐẾN VỚI",
            title: "THẾ GIỚI NỘI TÂM",
            subtext: "Mỗi câu từ nơi đây đều mang một mảnh tâm hồn tôi.",
            cta: "Bước vào thế giới của tôi",
            scroll: "cuộn xuống",
            music: { play: "Bật nhạc nền", pause: "Tạm dừng" }
        },
        intro: {
            topLine: "MỘT PHẦN TÂM HỒN TÔI",
            heading1: "Ai đang trú ngụ",
            heading2: "nơi này?",
            sub_heading: "Bạn đang bước vào một vũ trụ riêng tư",
            main_heading_1: "Ai",
            main_heading_2: "đang trú ngụ",
            bio_1: "Đằng sau màn hình là một mảnh tâm hồn tôi. Không chỉ là mã lệnh, mà là bản giao hưởng của logic và cảm xúc đan xen.",
            bio_2: "Tại đây, bóng tối có màu sắc và sự tĩnh lặng cũng cất lời. Tôi tạo ra những trải nghiệm số không chỉ để vận hành—mà để thở.",
            bio_3: "Hãy bước nhẹ thôi, vì bạn đang đi trên những giấc mơ của tôi.",
            pill_1: "Tôi xây dựng thế giới",
            pill_2: "Tôi thiết kế cảm xúc",
            pill_3: "Tôi thoát khỏi thực tại",
            card_role: "KIẾN TRÚC SƯ",
            card_insight: "THẤU CẢM",
            card_soul: "TÂM HỒN",
            signal_connected: "Đã kết nối",
            signal_incoming: "Tín hiệu đến",
            msg_resonating: "Đang cộng hưởng với bạn",
            msg_new: "1 Tin nhắn mới",
            btn_read_again: "Đọc lại thư",
            btn_unseal: "Mở niêm phong thư",
            body1: "Chào mừng đến với nơi trú ẩn của tôi, nơi suy nghĩ biến thành những vì sao và cảm xúc dệt nên dải ngân hà của sự sống.",
            body2: "Tôi là tran vo, và đây là nơi tôi lưu giữ những âm hưởng từ cuộc hành trình của mình.",
            tags: ["Tĩnh lặng", "Sáng tạo", "Thấu cảm", "Nghệ thuật"],
            backgroundText: "THIẾT KẾ"
        },
        universe: {
            title: "Cõi Lòng",
            subtitle: "Hãy lắng nghe rung động bên trong và chạm vào cung bậc cảm xúc bạn muốn khám phá",
            syncing: "Đang đồng bộ cảm xúc...",
            explore_all: "Khám phá tất cả ký ức",
            no_posts: "Tĩnh lặng...",
            listen_trigger: "Trân muốn được lắng nghe bạn..."
        },
        featured: {
            label: "Ký ức Nổi bật",
            loading: "Đang truyền tải ký ức...",
            eyebrow: "Một Ký Ức Chẳng Chịu Phai Mờ",
            drag_tip: "Kéo ảnh lên/xuống để chỉnh vị trí",
            unseal: "Mở niêm phong ký ức này",
            step_inside: "Bước Vào Bên Trong",
            explore_all: "Khám phá tất cả"
        },
        letter: {
            resonance: "Âm hưởng Cõi Mơ",
            open: "Mở thư",
            opening: "Đang mở...",
            close_hint: "Đóng",
            unread: "1 Tin nhắn mới"
        }
    }
};

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(localStorage.getItem('preferredLang') || 'en');
    const [translations, setTranslations] = useState(INITIAL_TRANSLATIONS);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchTranslations = async () => {
            try {
                const res = await api.get('/translations');
                console.log("🌐 Translations API Response:", res);
                if (res.success && Array.isArray(res.data)) {
                    // Start with a deep copy of INITIAL_TRANSLATIONS to maintain structure
                    const nextTranslations = JSON.parse(JSON.stringify(INITIAL_TRANSLATIONS));

                    res.data.forEach(item => {
                        ['en', 'vi'].forEach(lang => {
                            if (!nextTranslations[lang][item.namespace]) {
                                nextTranslations[lang][item.namespace] = {};
                            }

                            let value = item[lang];
                            if (item.key_name === 'tags' && typeof value === 'string') {
                                value = value.split('|').map(s => s.trim());
                            }

                            const delimiter = item.key_name.includes('.') ? '.' : (item.key_name.includes('_') ? '_' : null);

                            if (delimiter) {
                                const [parent, child] = item.key_name.split(delimiter);
                                if (!nextTranslations[lang][item.namespace][parent]) {
                                    nextTranslations[lang][item.namespace][parent] = {};
                                }
                                nextTranslations[lang][item.namespace][parent][child] = value;
                            } else {
                                nextTranslations[lang][item.namespace][item.key_name] = value;
                            }
                        });
                    });
                    setTranslations(nextTranslations);
                    setError(null);
                } else {
                    setError("Invalid data format from API");
                }
            } catch (err) {
                console.error("❌ Language Core Bridge failure:", err);
                setError(err.message || "Failed to connect to API");
            } finally {
                setLoading(false);
            }
        };

        fetchTranslations();
    }, []);

    const changeLanguage = (lang) => {
        setLanguage(lang);
        localStorage.setItem('preferredLang', lang);
    };

    // Safety layer: Deep merge with INITIAL_TRANSLATIONS to ensure structure integrity
    const currentLangData = translations[language] || INITIAL_TRANSLATIONS[language];
    const t = {
        ...INITIAL_TRANSLATIONS[language],
        ...currentLangData,
        landing: { ...INITIAL_TRANSLATIONS[language].landing, ...(currentLangData.landing || {}) },
        intro: { ...INITIAL_TRANSLATIONS[language].intro, ...(currentLangData.intro || {}) },
        universe: { ...INITIAL_TRANSLATIONS[language].universe, ...(currentLangData.universe || {}) },
        letter: { ...INITIAL_TRANSLATIONS[language].letter, ...(currentLangData.letter || {}) },
        featured: { ...INITIAL_TRANSLATIONS[language].featured, ...(currentLangData.featured || {}) }
    };

    console.log("🌐 Final [t] object for render:", t);

    return (
        <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t, loading }}>
            {error && (
                <div className="fixed top-0 left-0 w-full bg-red-500/80 text-white text-[10px] py-1 text-center z-[9999] backdrop-blur-md">
                    API CONNECTION ERROR: {error}
                </div>
            )}
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
