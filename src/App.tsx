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
    const [focusMode, setFocusMode] = useState(() => localStorage.getItem('site-scroll-mode') === 'focus');
    const [lowPerformanceMode] = useState(() => localStorage.getItem('site-low-performance') === 'true');
    const focusScrollEnabled = focusMode && !lowPerformanceMode;
    const wallpaperPlaying = !lowPerformanceMode;
    const [wallpaperReady, setWallpaperReady] = useState(false);
    const [heroSceneReady, setHeroSceneReady] = useState(false);
    const [criticalAssetsReady, setCriticalAssetsReady] = useState(false);
    const [animationsEnabled, setAnimationsEnabled] = useState(false);
    const [activeSection, setActiveSection] = useState('hero');
    const [scrolled, setScrolled] = useState(false);
    const headerVideoRef = useRef<HTMLVideoElement | null>(null);
    const bgOverlayRef = useRef<HTMLDivElement | null>(null);
    const handleHeroSceneReady = useCallback(() => setHeroSceneReady(true), []);
    const handleIntroComplete = useCallback(() => setAnimationsEnabled(true), []);
    const assetsReady = wallpaperReady && heroSceneReady && criticalAssetsReady;
    useEffect(() => {
        document.body.classList.toggle('light-theme', theme === 'light');
        document.documentElement.dataset.theme = theme;
        const favicon = document.querySelector<HTMLLinkElement>('#siteFavicon');
        if (favicon) favicon.href = `/assets/images/logo-${theme}.webp`;
    }, [theme]);

    useEffect(() => {
        let active = true;
        const assetTimeout = window.setTimeout(() => {
            console.warn('Critical startup assets did not finish loading in time; continuing with available fallbacks.');
            if (active) setCriticalAssetsReady(true);
        }, 12000);
        const images = Array.from(document.querySelectorAll<HTMLImageElement>('#navbar img, #hero img'));
        const waitForImage = (image: HTMLImageElement) => new Promise<void>(resolve => {
            const finish = () => {
                image.removeEventListener('load', finish);
                image.removeEventListener('error', finish);
                if (image.naturalWidth === 0) console.warn(`Could not load a critical image: ${image.currentSrc || image.src}`);
                if (typeof image.decode === 'function' && image.naturalWidth > 0) {
                    void image.decode().catch(error => {
                        console.warn(`Could not decode a critical image: ${image.currentSrc || image.src}`, error);
                    }).finally(resolve);
                    return;
                }
                resolve();
            };

            if (image.complete) finish();
            else {
                image.addEventListener('load', finish, { once: true });
                image.addEventListener('error', finish, { once: true });
            }
        });
        const fontsReady = document.fonts?.ready ?? Promise.resolve();

        void Promise.all([fontsReady, ...images.map(waitForImage)]).then(() => {
            window.clearTimeout(assetTimeout);
            if (active) setCriticalAssetsReady(true);
        }).catch(error => {
            window.clearTimeout(assetTimeout);
            console.error('Could not finish loading the portfolio fonts and critical images:', error);
            if (active) setCriticalAssetsReady(true);
        });

        return () => {
            active = false;
            window.clearTimeout(assetTimeout);
        };
    }, []);

    useEffect(() => {
        const video = headerVideoRef.current;
        if (!video) {
            setWallpaperReady(true);
            return undefined;
        }

        const source = video.querySelector('source');
        const posterUrl = `/assets/images/header-${theme}.webp`;

        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.autoplay = wallpaperPlaying && !document.body.classList.contains('site-intro-active');
        video.dataset.theme = theme;
        video.poster = posterUrl;

        let ready = false;
        let readyTimeout = 0;
        let posterImage: HTMLImageElement | null = null;
        const markWallpaperReady = () => {
            if (ready) return;
            ready = true;
            window.clearTimeout(readyTimeout);
            setWallpaperReady(true);
        };
        const loadPosterFallback = () => {
            if (posterImage) return;
            posterImage = new Image();
            posterImage.onload = markWallpaperReady;
            posterImage.onerror = () => {
                console.warn('Could not load the static header background image.');
                markWallpaperReady();
            };
            posterImage.src = posterUrl;
            if (posterImage.complete) {
                if (posterImage.naturalWidth === 0) console.warn('Could not load the static header background image.');
                markWallpaperReady();
            }
        };

        readyTimeout = window.setTimeout(() => {
            if (ready) return;
            console.warn('The header background did not become ready in time; continuing with the available fallback.');
            loadPosterFallback();
            if (ready) return;
            readyTimeout = window.setTimeout(() => {
                if (ready) return;
                console.warn('The static header background is still unavailable; continuing without it.');
                markWallpaperReady();
            }, 3000);
        }, 10000);

        if (!wallpaperPlaying || !source) {
            video.pause();
            video.removeAttribute('src');
            video.load();
            setWallpaperReady(false);
            loadPosterFallback();
            return () => {
                window.clearTimeout(readyTimeout);
                if (posterImage) {
                    posterImage.onload = null;
                    posterImage.onerror = null;
                }
            };
        }

        setWallpaperReady(false);
        source.type = theme === 'dark' ? 'video/webm' : 'video/mp4';
        source.src = theme === 'dark' ? '/assets/videos/header-dark.webm' : '/assets/videos/header-light.mp4';

        const playVideo = () => {
            if (wallpaperPlaying && video.paused && !document.body.classList.contains('site-intro-active')) {
                video.play().catch(error => {
                    if (error instanceof DOMException && (error.name === 'NotAllowedError' || error.name === 'AbortError')) return;
                    console.warn('Could not start the live wallpaper video.', error);
                });
            }
        };
        const handleWallpaperReady = () => markWallpaperReady();
        const handleWallpaperError = () => {
            console.warn('Could not load the live wallpaper; falling back to the static background.', video.error);
            loadPosterFallback();
        };
        const handleVisibility = () => {
            if (!document.hidden) playVideo();
        };
        const handleIntroComplete = () => playVideo();

        video.addEventListener('loadeddata', handleWallpaperReady);
        video.addEventListener('canplay', handleWallpaperReady);
        video.addEventListener('canplay', playVideo);
        video.addEventListener('ended', playVideo);
        video.addEventListener('error', handleWallpaperError);
        window.addEventListener('pageshow', playVideo);
        document.addEventListener('visibilitychange', handleVisibility);
        document.addEventListener('portfolio:intro-complete', handleIntroComplete);
        video.load();
        playVideo();
        if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) markWallpaperReady();

        return () => {
            window.clearTimeout(readyTimeout);
            if (posterImage) {
                posterImage.onload = null;
                posterImage.onerror = null;
            }
            video.removeEventListener('loadeddata', handleWallpaperReady);
            video.removeEventListener('canplay', handleWallpaperReady);
            video.removeEventListener('canplay', playVideo);
            video.removeEventListener('ended', playVideo);
            video.removeEventListener('error', handleWallpaperError);
            window.removeEventListener('pageshow', playVideo);
            document.removeEventListener('visibilitychange', handleVisibility);
            document.removeEventListener('portfolio:intro-complete', handleIntroComplete);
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

    const togglePerformanceMode = () => {
        localStorage.setItem('site-low-performance', String(!lowPerformanceMode));
        window.location.reload();
    };

    return (
        <>
            {animationsEnabled && <SmoothScroll focusMode={focusScrollEnabled} lenisEnabled={!lowPerformanceMode} />}
            <HeroReveal assetsReady={assetsReady} onComplete={handleIntroComplete} />
            {animationsEnabled && <CardsReveal />}
            <div id="fixedBg" className={`fixed-bg${wallpaperPlaying ? '' : ' wallpaper-static'}`}>
                <video
                    ref={headerVideoRef}
                    id="headerVideo"
                    className="fixed-bg-video"
                    data-theme={theme}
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
            {animationsEnabled && !lowPerformanceMode && <AmbientShapes />}

            <Navbar
                activeSection={activeSection}
                scrolled={scrolled}
                theme={theme}
                onThemeToggle={toggleTheme}
                lowPerformanceMode={lowPerformanceMode}
                onLowPerformanceToggle={togglePerformanceMode}
                focusMode={focusScrollEnabled}
                onScrollModeToggle={toggleScrollMode}
                showSkillsSection={SHOW_SKILLS_SECTION}
            />

            <main>
                <HeroSection threeEnabled={!lowPerformanceMode} onSceneReady={handleHeroSceneReady} />
                <AboutCard animationsEnabled={animationsEnabled} />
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
            {animationsEnabled && !lowPerformanceMode && <CustomCursor />}
            {lowPerformanceMode && (
                <div className="performance-mode-pill" role="status" aria-live="polite">
                    <span className="performance-mode-indicator" aria-hidden="true" />
                    {t('header.performance.activeLabel')}
                </div>
            )}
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
