import { useEffect } from 'react';
import Lenis from 'lenis';

let lenisInstance: Lenis | null = null;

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

export default function SmoothScroll() {
    useEffect(() => {
        const lenis = new Lenis({
            anchors: true,
            autoRaf: true,
            lerp: 0.075,
            stopInertiaOnNavigate: true,
            wheelMultiplier: 0.85
        });
        lenisInstance = lenis;

        return () => {
            if (lenisInstance === lenis) lenisInstance = null;
            lenis.destroy();
        };
    }, []);

    return null;
}
