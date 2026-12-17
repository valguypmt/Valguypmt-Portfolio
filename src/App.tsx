import { useCallback, useEffect, useRef, useState } from 'react';
import { PortfolioProvider, usePortfolio } from './PortfolioContext';
import CardsReveal from './animations/CardsReveal';
import CustomCursor from './animations/Cursor';
import HeroReveal from './animations/HeroReveal';
import SmoothScroll from './animations/ScrollBehavior';
import AboutCard from './components/About';
import ContactCard from './components/Contact';
import HeroSection from './components/Hero';
import { GitHubIcon, LinkedInIcon, YouTubeIcon } from './components/Icons';
import Navbar from './components/Navbar';
import ProjectsSection from './components/projects/Projects';
import AmbientShapes from './components/AmbientShapes';
import SkillsSection from './components/Skill';

const SHOW_SKILLS_SECTION = false;

const footerSocialLinks = [
    { key: 'github', href: 'https://github.com/valguypmt', Icon: GitHubIcon },
    { key: 'linkedin', href: 'https://www.linkedin.com/in/valguy-pmt-a09b56452/', Icon: LinkedInIcon },
    { key: 'youtube', href: 'https://www.youtube.com/@ValguyYT', Icon: YouTubeIcon }
] as const;

function Portfolio() {
    const { t } = usePortfolio();
    const [theme, setTheme] = useState<'dark' | 'light'>(() => localStorage.getItem('site-theme') === 'light' ? 'light' : 'dark');
    const [focusMode, setFocusMode] = useState(() => localStorage.getItem('site-scroll-mode') !== 'normal');
    const [lowPerformanceMode, setLowPerformanceMode] = useState(() => localStorage.getItem('site-low-performance') === 'true');
    const wallpaperPlaying = !lowPerformanceMode;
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
        if (!video) return undefined;

        const source = video.querySelector('source');

        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.autoplay = wallpaperPlaying;
        video.dataset.theme = theme;
        video.poster = `/assets/images/header-${theme}.webp`;
        if (!wallpaperPlaying || !source) {
            video.pause();
            video.removeAttribute('src');
            video.load();
            return undefined;
        }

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

    useEffect(() => {
        localStorage.setItem('site-low-performance', String(lowPerformanceMode));
    }, [lowPerformanceMode]);

    const updateScrollState = useCallback(() => {
        const navbar = document.getElementById('navbar');
        const scrollY = window.scrollY;
        const heroHeight = window.innerHeight;
        const fadeProgress = Math.min(scrollY / (heroHeight * 0.8), 1);
        if (bgOverlayRef.current) bgOverlayRef.current.style.opacity = String(0.4 + fadeProgress * 0.6);
        setScrolled(scrollY > 50);

        if (navbar) {
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            const pageProgress = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;
            navbar.style.setProperty('--page-progress', String(pageProgress));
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

    const toggleScrollMode = () => {
        setFocusMode(current => {
            const next = !current;
            localStorage.setItem('site-scroll-mode', next ? 'focus' : 'normal');
            return next;
        });
    };

    return (
        <>
            <SmoothScroll focusMode={focusMode} />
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
                    {wallpaperPlaying && (
                        <source
                            key={theme}
                            src={theme === 'dark' ? '/assets/videos/header-dark.webm' : '/assets/videos/header-light.mp4'}
                            type={theme === 'dark' ? 'video/webm' : 'video/mp4'}
                        />
                    )}
                </video>
                <div ref={bgOverlayRef} id="bgOverlay" style={{ opacity: 0.4 }} />
            </div>
            {!lowPerformanceMode && <AmbientShapes />}

            <Navbar
                activeSection={activeSection}
                scrolled={scrolled}
                theme={theme}
                onThemeToggle={toggleTheme}
                lowPerformanceMode={lowPerformanceMode}
                onLowPerformanceToggle={() => setLowPerformanceMode(mode => !mode)}
                focusMode={focusMode}
                onScrollModeToggle={toggleScrollMode}
                showSkillsSection={SHOW_SKILLS_SECTION}
            />

            <main>
                <HeroSection threeEnabled={!lowPerformanceMode} />
                <AboutCard />
                {SHOW_SKILLS_SECTION && <SkillsSection />}
                <ProjectsSection />

                <div className="contact-footer-stage">
                    <ContactCard />
                    <div className="footer-shell">
                        <footer role="contentinfo">
                            <div className="site-footer footer-thanks">
                                <div className="footer-bottom-row">
                                    <div className="footer-bottom-left">
                                        <p>{t('footer.license')}</p>
                                        <nav className="footer-social-links" aria-label={t('footer.socialLabel')}>
                                            {footerSocialLinks.map(({ key, href, Icon }) => (
                                                <a
                                                    className="footer-social-link"
                                                    href={href}
                                                    aria-label={`${t(`footer.social.${key}.name`)}: ${t(`footer.social.${key}.description`)}`}
                                                    title={t(`footer.social.${key}.name`)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    key={key}
                                                >
                                                    <Icon />
                                                </a>
                                            ))}
                                        </nav>
                                    </div>
                                    <nav className="footer-utility-links" aria-label={t('footer.utilityLabel')}>
                                        <a className="footer-back-to-top" href="#hero" aria-label={t('footer.backToTop')}>
                                            <span>{t('footer.backToTop')}</span>
                                            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M12 19V5" />
                                                <path d="m5 12 7-7 7 7" />
                                            </svg>
                                        </a>
                                        <a className="footer-site-source" href="https://github.com/valguypmt/Valguypmt-Portfolio" target="_blank" rel="noopener noreferrer">
                                            {t('footer.siteSource')}
                                        </a>
                                    </nav>
                                </div>
                            </div>
                        </footer>
                    </div>
                </div>
            </main>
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
