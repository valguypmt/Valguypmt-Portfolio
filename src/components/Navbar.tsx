import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { usePortfolio } from '../PortfolioContext';
import useBackgroundMusic from './MusicControl';
import { MusicIcon, PerformanceIcon, ScrollModeIcon, ThemeIcon } from './Icons';

type NavbarProps = {
    activeSection: string;
    scrolled: boolean;
    theme: 'dark' | 'light';
    onThemeToggle: () => void;
    lowPerformanceMode: boolean;
    onLowPerformanceToggle: () => void;
    focusMode: boolean;
    onScrollModeToggle: () => void;
    showSkillsSection: boolean;
};

export default function Navbar({ activeSection, scrolled, theme, onThemeToggle, lowPerformanceMode, onLowPerformanceToggle, focusMode, onScrollModeToggle, showSkillsSection }: NavbarProps) {
    const { language, changeLanguage, t } = usePortfolio();
    const music = useBackgroundMusic();
    const headerRef = useRef<HTMLElement | null>(null);
    const musicWrapRef = useRef<HTMLDivElement | null>(null);
    const mobileNavToggleRef = useRef<HTMLButtonElement | null>(null);
    const pressTimerRef = useRef<number>(0);
    const dismissTimerRef = useRef<number>(0);
    const suppressClickRef = useRef<boolean>(false);
    const [volumeOpen, setVolumeOpen] = useState(false);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [logoFailed, setLogoFailed] = useState(false);

    const openVolume = () => {
        setVolumeOpen(true);
        window.clearTimeout(dismissTimerRef.current);
        dismissTimerRef.current = window.setTimeout(() => setVolumeOpen(false), 5000);
    };

    useEffect(() => {
        const handlePointerDown = (event: PointerEvent) => {
            if (!(event.target instanceof Node) || !musicWrapRef.current?.contains(event.target)) setVolumeOpen(false);
            if (mobileNavOpen && (!(event.target instanceof Node) || !headerRef.current?.contains(event.target))) {
                setMobileNavOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                if (volumeOpen) {
                    setVolumeOpen(false);
                    musicWrapRef.current?.querySelector<HTMLButtonElement>('.music-control')?.focus();
                } else if (mobileNavOpen) {
                    setMobileNavOpen(false);
                    mobileNavToggleRef.current?.focus();
                }
            }
        };
        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
            window.clearTimeout(pressTimerRef.current);
            window.clearTimeout(dismissTimerRef.current);
        };
    }, [mobileNavOpen, volumeOpen]);

    const handleMusicPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
        if (event.pointerType !== 'touch') return;
        pressTimerRef.current = window.setTimeout(() => {
            openVolume();
            suppressClickRef.current = true;
            window.setTimeout(() => {
                suppressClickRef.current = false;
            }, 1000);
        }, 500);
    };
    const cancelMusicPress = () => window.clearTimeout(pressTimerRef.current);
    const handleMusicClick = () => {
        if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
        }
        music.toggle();
    };

    const links = [
        ['hero', 'header.navigation.home'],
        ['about-me', 'header.navigation.about'],
        ['skills', 'header.navigation.skills'],
        ['projects', 'header.navigation.projects'],
        ['contact', 'header.navigation.contact']
    ] as const;
    const visibleLinks = links.filter(([id]) => showSkillsSection || id !== 'skills');

    return (
        <>
            <header ref={headerRef} id="navbar" className={`site-header${scrolled ? ' is-scrolled' : ' at-top'}`}>
                <a className="site-brand" href="#hero" aria-label={t('header.brandHomeLabel')}>
                    <span className="brand-logo" aria-hidden="true">
                        <span className="brand-logo-fallback">V</span>
                        <img
                            id="brandLogoImage"
                            src={`/assets/images/logo-${theme}.webp`}
                            alt={t('header.logoAlt')}
                            width="32"
                            height="32"
                            hidden={logoFailed}
                            onError={() => setLogoFailed(true)}
                            onLoad={() => setLogoFailed(false)}
                        />
                    </span>
                    <span className="brand-copy">
                        <strong>Valguy</strong>
                        <span>{t('header.subtitle')}</span>
                    </span>
                </a>

                <nav id="mobile-site-nav" className={`site-nav${mobileNavOpen ? ' is-mobile-open' : ''}`} aria-label={t('header.navigationLabel')}>
                    {visibleLinks.map(([id, label]) => (
                        <a key={id} href={`#${id}`} aria-current={activeSection === id ? 'location' : undefined} onClick={() => setMobileNavOpen(false)}>
                            {t(label)}
                        </a>
                    ))}
                </nav>

                <div className="header-actions">
                    <button
                        className="header-control language-control"
                        type="button"
                        aria-label={t(language === 'en' ? 'header.language.toVietnamese' : 'header.language.toEnglish')}
                        data-selected={language.toUpperCase()}
                        title={t(language === 'en' ? 'header.language.toVietnamese' : 'header.language.toEnglish')}
                        onClick={() => changeLanguage(language === 'en' ? 'vi' : 'en')}
                    >
                        <span className="language-current">{language.toUpperCase()}</span>
                    </button>
                    <button
                        className="header-control theme-control"
                        type="button"
                        aria-label={t(theme === 'light' ? 'header.theme.toDark' : 'header.theme.toLight')}
                        aria-pressed={theme === 'light'}
                        data-selected={theme}
                        title={t(theme === 'light' ? 'header.theme.toDark' : 'header.theme.toLight')}
                        onClick={onThemeToggle}
                    >
                        <ThemeIcon />
                    </button>
                    <button
                        className="header-control performance-control"
                        type="button"
                        aria-label={t(lowPerformanceMode ? 'header.performance.disableLow' : 'header.performance.enableLow')}
                        aria-pressed={lowPerformanceMode}
                        data-selected={lowPerformanceMode ? 'enabled' : 'disabled'}
                        title={t(lowPerformanceMode ? 'header.performance.disableLow' : 'header.performance.enableLow')}
                        onClick={onLowPerformanceToggle}
                    >
                        <PerformanceIcon lowPerformance={lowPerformanceMode} />
                    </button>
                    <button
                        className="header-control scroll-mode-control"
                        type="button"
                        aria-label={t(focusMode ? 'header.scrollMode.toNormal' : 'header.scrollMode.toFocus')}
                        aria-pressed={focusMode}
                        data-selected={focusMode ? 'focus' : 'normal'}
                        title={t(focusMode ? 'header.scrollMode.toNormal' : 'header.scrollMode.toFocus')}
                        onClick={onScrollModeToggle}
                    >
                        <ScrollModeIcon focus={focusMode} />
                    </button>
                    <div ref={musicWrapRef} className={`music-control-wrap${volumeOpen ? ' is-volume-open' : ''}`}>
                        <button
                            className="header-control music-control"
                            type="button"
                            aria-label={music.label}
                            aria-pressed={music.playing}
                            data-selected={music.unavailable ? 'unavailable' : music.playing ? 'playing' : 'muted'}
                            title={music.label}
                            onPointerDown={handleMusicPointerDown}
                            onPointerUp={cancelMusicPress}
                            onPointerCancel={cancelMusicPress}
                            onPointerLeave={cancelMusicPress}
                            onClick={handleMusicClick}
                        >
                            <MusicIcon muted={!music.playing} />
                        </button>
                        <div className="music-volume-panel" role="group" aria-label={t('header.music.volumeLabel')}>
                            <label className="music-volume-label" htmlFor="musicVolume">{t('header.music.volume')}</label>
                            <input
                                id="musicVolume"
                                className="music-volume-slider"
                                type="range"
                                min="0"
                                max="100"
                                step="1"
                                value={music.volume}
                                aria-label={t('header.music.volumeLabel')}
                                onChange={event => music.changeVolume(event.target.value)}
                            />
                            <output className="music-volume-value" htmlFor="musicVolume">{music.volume}%</output>
                            <details className="music-attribution">
                                <summary>{t('header.music.credit')}</summary>
                                <div className="music-attribution-details">
                                    <a href="https://www.youtube.com/watch?v=JF7_n4ic3RY" target="_blank" rel="noopener noreferrer">distant · numbthefeelings</a>
                                    <p>Provided to YouTube by YourVid GmbH</p>
                                    <p>℗ 2026 Free To Use (<a href="https://freetouse.com/music" target="_blank" rel="noopener noreferrer">freetouse.com</a>)</p>
                                    <p>Released on: 2026-02-24</p>
                                    <p>Producer: Bogdan Glukhov</p>
                                    <p>Music Publisher: Copyright Control</p>
                                    <p>Composer: Bogdan Glukhov</p>
                                </div>
                            </details>
                        </div>
                    </div>
                </div>
                <button
                    ref={mobileNavToggleRef}
                    className="mobile-nav-toggle"
                    type="button"
                    aria-label={t(mobileNavOpen ? 'header.navigationMenu.close' : 'header.navigationMenu.open')}
                    aria-expanded={mobileNavOpen}
                    aria-controls="mobile-site-nav"
                    onClick={() => setMobileNavOpen(open => !open)}
                >
                    <span />
                    <span />
                    <span />
                </button>
                <div className="nav-scroll-progress" aria-hidden="true">
                    <span />
                </div>
            </header>
            <audio ref={music.audioRef} preload="none" loop muted hidden>
                <source src="/assets/Backgroundmusic.mp3" type="audio/mpeg" />
            </audio>
        </>
    );
}
