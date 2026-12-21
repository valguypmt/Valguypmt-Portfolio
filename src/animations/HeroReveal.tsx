import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const MIN_LOADING_TIME_MS = 1000;
const MAX_LOADING_TIME_MS = 3000;
const INTRO_EXIT_DURATION_MS = 260;
const INTRO_ANIMATION_DURATION_MS = 1450;

export default function HeroReveal({ assetsReady, onComplete }: { assetsReady: boolean; onComplete: () => void }) {
    const [showIntro, setShowIntro] = useState(true);
    const [isExiting, setIsExiting] = useState(false);
    const introStartedAtRef = useRef(0);
    const introAnimationTimerRef = useRef(0);

    useLayoutEffect(() => {
        const body = document.body;
        introStartedAtRef.current = performance.now();
        body.classList.add('site-intro-active');
        body.classList.add('intro-pending');

        return () => {
            window.clearTimeout(introAnimationTimerRef.current);
            body.classList.remove('intro-pending', 'intro-active', 'site-intro-active');
            document.querySelectorAll<HTMLElement>('#navbar, #hero').forEach(target => {
                target.style.removeProperty('--intro-delay');
                target.style.removeProperty('--intro-tilt');
            });
        };
    }, []);

    useEffect(() => {
        if (!showIntro) return undefined;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const minimumDisplayTime = reducedMotion ? 0 : MIN_LOADING_TIME_MS;
        const now = performance.now();
        const elapsedTime = now - introStartedAtRef.current;
        const latestExitStart = MAX_LOADING_TIME_MS - (reducedMotion ? 0 : INTRO_EXIT_DURATION_MS);
        const exitAt = assetsReady
            ? Math.min(Math.max(minimumDisplayTime, elapsedTime), latestExitStart)
            : latestExitStart;
        const remainingTime = Math.max(0, exitAt - elapsedTime);
        let removeIntroTimer = 0;
        const exitTimer = window.setTimeout(() => {
            const finishIntro = () => {
                setShowIntro(false);
                requestAnimationFrame(() => {
                    const body = document.body;
                    body.classList.remove('site-intro-active', 'intro-pending');
                    if (!reducedMotion) {
                        document.querySelectorAll<HTMLElement>('#navbar, #hero').forEach((target, index) => {
                            target.style.setProperty('--intro-delay', `${index * 90}ms`);
                            target.style.setProperty('--intro-tilt', index % 2 === 0 ? '-4deg' : '4deg');
                        });
                        body.classList.add('intro-active');
                        introAnimationTimerRef.current = window.setTimeout(() => {
                            body.classList.remove('intro-active');
                            document.querySelectorAll<HTMLElement>('#navbar, #hero').forEach(target => {
                                target.style.removeProperty('--intro-delay');
                                target.style.removeProperty('--intro-tilt');
                            });
                        }, INTRO_ANIMATION_DURATION_MS);
                    }
                    document.dispatchEvent(new Event('portfolio:intro-complete'));
                    onComplete();
                });
            };

            if (reducedMotion) {
                finishIntro();
                return;
            }

            setIsExiting(true);
            const remainingLoadingTime = Math.max(0, MAX_LOADING_TIME_MS - (performance.now() - introStartedAtRef.current));
            removeIntroTimer = window.setTimeout(finishIntro, Math.min(INTRO_EXIT_DURATION_MS, remainingLoadingTime));
        }, remainingTime);

        return () => {
            window.clearTimeout(exitTimer);
            window.clearTimeout(removeIntroTimer);
        };
    }, [assetsReady, onComplete, showIntro]);

    if (!showIntro) return null;

    return (
        <div className={`site-intro${isExiting ? ' is-exiting' : ''}`} role="status" aria-label="Loading portfolio">
            <h2 className="animate" aria-hidden="true">Loading</h2>
        </div>
    );
}
