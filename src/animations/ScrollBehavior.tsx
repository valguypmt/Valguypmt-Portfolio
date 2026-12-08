import { useEffect } from 'react';
import Lenis from 'lenis';

let lenisInstance: Lenis | null = null;
const CINEMATIC_STAGES = [
    { section: '#about-me', panel: '.about-me-panel' },
    { section: '#skills', panel: '.skills-panel' },
    { section: '#projects', panel: '.projects-panel' },
    { section: '#contact', panel: '.contact-panel' }
] as const;
const SCENE_PHASE_FRACTION = 1 / 3;

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const smoothstep = (value: number) => {
    const progress = clamp(value);
    return progress * progress * (3 - 2 * progress);
};

type SmoothScrollProps = {
    cinematicMode: boolean;
};

export function scrollByImmediately(delta: number) {
    const scrollElement = document.scrollingElement;
    if (!scrollElement) return;

    const limit = lenisInstance?.limit ?? Math.max(0, scrollElement.scrollHeight - scrollElement.clientHeight);
    const current = lenisInstance?.scroll ?? scrollElement.scrollTop;
    const target = Math.max(0, Math.min(limit, current + delta));

    if (lenisInstance) {
        lenisInstance.scrollTo(target, { immediate: true, force: true });
        return;
    }

    scrollElement.scrollTo({ top: target, behavior: 'instant' });
}

export default function SmoothScroll({ cinematicMode }: SmoothScrollProps) {
    useEffect(() => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const cinematicViewport = window.matchMedia('(min-width: 851px) and (min-height: 700px)');
        if (reducedMotion.matches) return undefined;

        const lenis = new Lenis({
            anchors: { duration: 1.3, easing: smoothstep },
            autoRaf: true,
            lerp: 0.075,
            stopInertiaOnNavigate: true,
            wheelMultiplier: 0.85
        });
        lenisInstance = lenis;

        let frameId = 0;
        const stages = CINEMATIC_STAGES.flatMap(({ section, panel }) => {
            const stage = document.querySelector<HTMLElement>(section);
            const content = stage?.querySelector<HTMLElement>(panel);
            return stage && content ? [{ stage, content }] : [];
        });
        const updateCinematicStages = () => {
            if (!cinematicMode || !cinematicViewport.matches || !stages.length) return;
            const viewportHeight = window.innerHeight;
            stages.forEach(({ stage, content }, index) => {
                const bounds = stage.getBoundingClientRect();
                const progress = clamp(-bounds.top / viewportHeight);
                const fadeIn = smoothstep(progress / SCENE_PHASE_FRACTION);
                const fadeOut = smoothstep((1 - progress) / SCENE_PHASE_FRACTION);
                const opacity = index === 0
                    ? fadeOut
                    : index === stages.length - 1
                        ? fadeIn
                        : Math.min(fadeIn, fadeOut);
                content.style.setProperty('--scene-scale', String(0.82 + opacity * 0.18));
                content.style.setProperty('--scene-opacity', String(opacity));
                content.style.pointerEvents = opacity < 0.05 ? 'none' : 'auto';
            });
        };
        const queueCinematicUpdate = () => {
            if (frameId) return;
            frameId = window.requestAnimationFrame(() => {
                frameId = 0;
                updateCinematicStages();
            });
        };
        const syncCinematicMode = () => {
            const enabled = cinematicMode && cinematicViewport.matches;
            document.body.classList.toggle('cinematic-scroll-enabled', enabled);
            document.documentElement.classList.toggle('cinematic-scroll-enabled', enabled);
            lenis.resize();
            if (enabled) queueCinematicUpdate();
            else {
                stages.forEach(({ content }) => {
                    content.style.removeProperty('--scene-scale');
                    content.style.removeProperty('--scene-opacity');
                    content.style.removeProperty('pointer-events');
                });
            }
        };

        syncCinematicMode();
        window.addEventListener('scroll', queueCinematicUpdate, { passive: true });
        window.addEventListener('resize', syncCinematicMode);
        cinematicViewport.addEventListener('change', syncCinematicMode);

        return () => {
            if (frameId) window.cancelAnimationFrame(frameId);
            window.removeEventListener('scroll', queueCinematicUpdate);
            window.removeEventListener('resize', syncCinematicMode);
            cinematicViewport.removeEventListener('change', syncCinematicMode);
            document.body.classList.remove('cinematic-scroll-enabled');
            document.documentElement.classList.remove('cinematic-scroll-enabled');
            stages.forEach(({ content }) => {
                content.style.removeProperty('--scene-scale');
                content.style.removeProperty('--scene-opacity');
                content.style.removeProperty('pointer-events');
            });
            if (lenisInstance === lenis) lenisInstance = null;
            lenis.destroy();
        };
    }, [cinematicMode]);

    return null;
}
