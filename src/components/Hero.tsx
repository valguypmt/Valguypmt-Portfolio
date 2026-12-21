import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { usePortfolio } from '../PortfolioContext';
import { ArrowIcon } from './Icons';

export default function HeroSection({ threeEnabled }: { threeEnabled: boolean }) {
    const { t } = usePortfolio();
    const visualRef = useRef<HTMLDivElement | null>(null);
    const fallbackRef = useRef<HTMLDivElement | null>(null);
    const [sceneReady, setSceneReady] = useState(false);

    useEffect(() => {
        const host = visualRef.current;
        if (!host) {
            console.warn('The hero visual host is unavailable; continuing with the fallback visual.');
            return undefined;
        }
        if (!threeEnabled) {
            setSceneReady(false);
            return undefined;
        }

        let active = true;
        let scene: { destroy: () => void } | null = null;
        void import('../three/HeroScene').then(({ initHeroThree }) => {
            if (!active) return;
            try {
                scene = initHeroThree(host);
            } catch (error) {
                console.error('Could not initialize the hero Three.js scene:', error);
            }

            if (scene) setSceneReady(true);
            else console.warn('WebGL is unavailable; showing the CSS hero fallback.');
        }).catch(error => {
            if (!active) return;
            console.error('Could not load the hero Three.js scene:', error);
            console.warn('Showing the CSS hero fallback.');
        });

        return () => {
            active = false;
            scene?.destroy();
        };
    }, [threeEnabled]);

    const moveFallback = (event: PointerEvent<HTMLDivElement>) => {
        if (sceneReady || !fallbackRef.current || !visualRef.current) return;
        const bounds = visualRef.current.getBoundingClientRect();
        const horizontalPosition = (event.clientX - bounds.left) / bounds.width - 0.5;
        const verticalPosition = (event.clientY - bounds.top) / bounds.height - 0.5;
        fallbackRef.current.style.transform = `rotateX(${verticalPosition * -18}deg) rotateY(${horizontalPosition * 18}deg)`;
    };

    const resetFallback = () => {
        if (!sceneReady && fallbackRef.current) fallbackRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
    };

    return (
        <section id="hero" className="hero-section">
            <div className="focus-scene-frame">
                <div className="hero-layout">
                    <div className="hero-content">
                        <p className="hero-eyebrow">
                            <span aria-hidden="true" />
                            <span>{t('hero.role')}</span>
                            <span className="hero-eyebrow-divider" aria-hidden="true">/</span>
                            <span>{t('hero.university')}</span>
                        </p>
                        <h1 className="hero-title">
                            <span className="hero-title-intro">{t('hero.greeting')}</span>
                            <span className="hero-title-name">
                                <span>{t('hero.name')}</span>
                                <span className="hero-title-period" />
                            </span>
                        </h1>
                        <p className="hero-description">{t('hero.tagline')}</p>
                        <div className="hero-actions">
                            <a className="hero-button hero-button-primary" href="#projects">
                                <span>{t('hero.explore')}</span>
                                <ArrowIcon />
                            </a>
                            <a className="hero-button hero-button-secondary" href="#contact">{t('hero.contact')}</a>
                        </div>
                    </div>
                    <div
                        ref={visualRef}
                        className={`hero-visual${sceneReady ? ' scene-ready' : ''}`}
                        aria-hidden="true"
                        onPointerMove={moveFallback}
                        onPointerLeave={resetFallback}
                    >
                        <div ref={fallbackRef} className="hero-object">
                            <span className="hero-orbit hero-orbit-one" />
                            <span className="hero-orbit hero-orbit-two" />
                            <span className="hero-orbit hero-orbit-three" />
                            <span className="hero-object-core">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="m5 5 7 14 7-14" />
                                </svg>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
