import { useCallback, useEffect, useRef, useState } from 'react';
import { PortfolioProvider, usePortfolio } from './PortfolioContext';
import CardsReveal from './animations/CardsReveal';
import CustomCursor from './animations/Cursor';
import HeroReveal from './animations/HeroReveal';
import SmoothScroll from './animations/SmoothScroll';
import AboutCard from './components/About';
import ContactCard from './components/Contact';
import HeroSection from './components/Hero';
import Navbar from './components/Navbar';
import ProjectsSection from './components/projects/Projects';

function Portfolio() {
    const { t } = usePortfolio();
    const [theme, setTheme] = useState<'dark' | 'light'>(() => localStorage.getItem('site-theme') === 'light' ? 'light' : 'dark');
    const [wallpaperPlaying, setWallpaperPlaying] = useState(true);
    const [activeSection, setActiveSection] = useState('hero');
    const [scrolled, setScrolled] = useState(false);
    const headerVideoRef = useRef<HTMLVideoElement | null>(null);
    const bgOverlayRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        document.body.classList.toggle('light-theme', theme === 'light');
        document.documentElement.dataset.theme = theme;
        const favicon = document.querySelector<HTMLLinkElement>('#siteFavicon');
        if (favicon) favicon.href = `/assets/images/logo-${theme}.webp`;
    }, [theme]);

    useEffect(() => {
        const video = headerVideoRef.current;
        const source = video?.querySelector('source');
        if (!video || !source) return undefined;

        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.autoplay = wallpaperPlaying;
        video.dataset.theme = theme;
        video.poster = `/assets/images/header-${theme}.webp`;
        source.type = theme === 'dark' ? 'video/webm' : 'video/mp4';
        source.src = theme === 'dark' ? '/assets/videos/header-dark.webm' : '/assets/videos/header-light.mp4';

        const playVideo = () => {
            if (wallpaperPlaying && video.paused) {
                video.play().catch(() => {});
            }
        };
        const handleVisibility = () => {
            if (!document.hidden) playVideo();
        };

        if (wallpaperPlaying) {
            video.load();
            playVideo();
        } else {
            video.pause();
        }

        video.addEventListener('canplay', playVideo);
        video.addEventListener('ended', playVideo);
        window.addEventListener('pageshow', playVideo);
        document.addEventListener('visibilitychange', handleVisibility);
        return () => {
            video.removeEventListener('canplay', playVideo);
            video.removeEventListener('ended', playVideo);
            window.removeEventListener('pageshow', playVideo);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [theme, wallpaperPlaying]);

    const updateScrollState = useCallback(() => {
        const navbar = document.getElementById('navbar');
        const scrollY = window.scrollY;
        const heroHeight = window.innerHeight;
        const fadeProgress = Math.min(scrollY / (heroHeight * 0.8), 1);
        if (bgOverlayRef.current) bgOverlayRef.current.style.opacity = String(0.4 + fadeProgress * 0.6);
        setScrolled(scrollY > 50);

        if (navbar) {
            const scrollPosition = scrollY + navbar.offsetHeight + 32;
            const sections = Array.from(navbar.querySelectorAll<HTMLAnchorElement>('.site-nav a'))
                .map(link => {
                    const id = link.hash.slice(1);
                    return { id, section: document.getElementById(id) };
                })
                .filter((item): item is { id: string; section: HTMLElement } => item.section !== null)
                .sort((first, second) => first.section.getBoundingClientRect().top + scrollY - (second.section.getBoundingClientRect().top + scrollY));
            const active = sections.reduce((current, item) => {
                const top = item.section.getBoundingClientRect().top + scrollY;
                return top <= scrollPosition ? item.id : current;
            }, sections[0]?.id || 'hero');
            setActiveSection(active);
        }
    }, []);

    useEffect(() => {
        updateScrollState();
        window.addEventListener('scroll', updateScrollState, { passive: true });
        window.addEventListener('resize', updateScrollState);
        return () => {
            window.removeEventListener('scroll', updateScrollState);
            window.removeEventListener('resize', updateScrollState);
        };
    }, [updateScrollState]);

    const toggleTheme = () => {
        setTheme(currentTheme => {
            const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
            localStorage.setItem('site-theme', nextTheme);
            return nextTheme;
        });
    };

    return (
        <>
            <SmoothScroll />
            <HeroReveal />
            <CardsReveal />
            <div id="fixedBg" className={`fixed-bg${wallpaperPlaying ? '' : ' wallpaper-static'}`}>
                <video
                    ref={headerVideoRef}
                    id="headerVideo"
                    className="fixed-bg-video"
                    data-theme={theme}
                    autoPlay={wallpaperPlaying}
                    muted
                    loop
                    playsInline
                    disablePictureInPicture
                    poster={`/assets/images/header-${theme}.webp`}
                    aria-hidden="true"
                >
                    <source
                        key={theme}
                        src={theme === 'dark' ? '/assets/videos/header-dark.webm' : '/assets/videos/header-light.mp4'}
                        type={theme === 'dark' ? 'video/webm' : 'video/mp4'}
                    />
                </video>
                <div ref={bgOverlayRef} id="bgOverlay" style={{ opacity: 0.4 }} />
            </div>

            <Navbar
                activeSection={activeSection}
                scrolled={scrolled}
                theme={theme}
                onThemeToggle={toggleTheme}
                wallpaperPlaying={wallpaperPlaying}
                onWallpaperToggle={() => setWallpaperPlaying(isPlaying => !isPlaying)}
            />

            <main>
                <HeroSection />
                <AboutCard />
                <ProjectsSection />
                <ContactCard />
            </main>

            <div className="footer-shell">
                <footer>
                    <div className="site-footer footer-thanks">
                        <p>{t('footer.thankYou')}</p>
                    </div>
                </footer>
            </div>
            <CustomCursor />
        </>
    );
}

export default function App() {
    return (
        <PortfolioProvider>
            <Portfolio />
        </PortfolioProvider>
    );
}
