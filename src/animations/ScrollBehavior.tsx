import { useEffect } from 'react';
import Lenis from 'lenis';

let lenisInstance: Lenis | null = null;
const FOCUS_STAGES = [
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
    focusMode: boolean;
    lenisEnabled: boolean;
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

export default function SmoothScroll({ focusMode, lenisEnabled }: SmoothScrollProps) {
    useEffect(() => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const focusViewport = window.matchMedia('(min-width: 851px) and (min-height: 700px)');
        if (reducedMotion.matches) return undefined;

        const lenis = lenisEnabled
            ? new Lenis({
                anchors: { duration: 0.65, easing: smoothstep },
                autoRaf: true,
                lerp: 0.075,
                stopInertiaOnNavigate: true,
                wheelMultiplier: 0.85
            })
            : null;
        if (lenis) lenisInstance = lenis;

        let frameId = 0;
        const stages = FOCUS_STAGES.flatMap(({ section, panel }) => {
            const stage = document.querySelector<HTMLElement>(section);
            const content = stage?.querySelector<HTMLElement>(panel);
            return stage && content ? [{ stage, content }] : [];
        });
        const updateFocusStages = () => {
            if (!focusMode || !focusViewport.matches || !stages.length) return;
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
                if (opacity >= 0.95) content.classList.add('has-entered-focus');
            });
        };
        const queueFocusUpdate = () => {
            if (frameId) return;
            frameId = window.requestAnimationFrame(() => {
                frameId = 0;
                updateFocusStages();
            });
        };
        const syncFocusMode = () => {
            const enabled = focusMode && focusViewport.matches;
            document.body.classList.toggle('focus-scroll-enabled', enabled);
            document.documentElement.classList.toggle('focus-scroll-enabled', enabled);
            lenis?.resize();
            if (enabled) queueFocusUpdate();
            else if (focusMode) {
                stages.forEach(({ content }) => {
                    content.style.removeProperty('--scene-scale');
                    content.style.removeProperty('--scene-opacity');
                    content.style.removeProperty('pointer-events');
                });
            }
        };

        syncFocusMode();
        if (focusMode) {
            window.addEventListener('scroll', queueFocusUpdate, { passive: true });
            focusViewport.addEventListener('change', syncFocusMode);
        }
        window.addEventListener('resize', syncFocusMode);

        return () => {
            if (frameId) window.cancelAnimationFrame(frameId);
            if (focusMode) {
                window.removeEventListener('scroll', queueFocusUpdate);
                focusViewport.removeEventListener('change', syncFocusMode);
            }
            window.removeEventListener('resize', syncFocusMode);
            document.body.classList.remove('focus-scroll-enabled');
            document.documentElement.classList.remove('focus-scroll-enabled');
            stages.forEach(({ content }) => {
                content.style.removeProperty('--scene-scale');
                content.style.removeProperty('--scene-opacity');
                content.style.removeProperty('pointer-events');
            });
            if (lenis) {
                if (lenisInstance === lenis) lenisInstance = null;
                lenis.destroy();
            }
        };
    }, [focusMode, lenisEnabled]);

    return null;
}
