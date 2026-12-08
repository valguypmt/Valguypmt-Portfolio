import { useEffect, useRef } from 'react';
import { scrollByImmediately } from './ScrollBehavior';

const AUTO_SCROLL_DEAD_ZONE = 12;
const AUTO_SCROLL_SPEED_PER_PIXEL = 14;
const MAX_AUTO_SCROLL_SPEED = 2400;
const AUTO_SCROLL_EXCLUDED_TARGETS = 'a, button, input, textarea, select, label, summary, audio, video, iframe, [role="button"], [role="link"], [contenteditable="true"]';

type AutoScrollState = {
    anchorY: number;
    pointerY: number;
    lastFrameAt: number;
    frameId: number;
};

export default function CustomCursor() {
    const cursorRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const cursor = cursorRef.current;
        if (!cursor) return undefined;
        const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
        if (!finePointer.matches) return undefined;

        let autoScrollState: AutoScrollState | null = null;
        const stopAutoScroll = () => {
            if (!autoScrollState) return;
            cancelAnimationFrame(autoScrollState.frameId);
            autoScrollState = null;
            cursor.classList.remove('is-auto-scrolling', 'is-scroll-up', 'is-scroll-down');
        };
        const updateAutoScroll = (timestamp: number) => {
            const state = autoScrollState;
            const scrollElement = document.scrollingElement;
            if (!state || !scrollElement) {
                stopAutoScroll();
                return;
            }

            const distance = state.pointerY - state.anchorY;
            const activeDistance = Math.sign(distance) * Math.max(0, Math.abs(distance) - AUTO_SCROLL_DEAD_ZONE);
            const speed = Math.sign(activeDistance) * Math.min(Math.abs(activeDistance) * AUTO_SCROLL_SPEED_PER_PIXEL, MAX_AUTO_SCROLL_SPEED);
            const elapsed = Math.min(Math.max((timestamp - state.lastFrameAt) / 1000, 0), 0.05);
            state.lastFrameAt = timestamp;

            if (speed !== 0) {
                const maxScroll = Math.max(0, scrollElement.scrollHeight - scrollElement.clientHeight);
                scrollByImmediately(speed * elapsed);
                if ((speed < 0 && scrollElement.scrollTop === 0) || (speed > 0 && scrollElement.scrollTop === maxScroll)) {
                    stopAutoScroll();
                    return;
                }
            }

            state.frameId = requestAnimationFrame(updateAutoScroll);
        };
        const startAutoScroll = (event: PointerEvent) => {
            autoScrollState = {
                anchorY: event.clientY,
                pointerY: event.clientY,
                lastFrameAt: performance.now(),
                frameId: 0
            };
            cursor.style.setProperty('--scroll-anchor-x', `${event.clientX}px`);
            cursor.style.setProperty('--scroll-anchor-y', `${event.clientY}px`);
            cursor.classList.add('is-auto-scrolling', 'is-visible');
            autoScrollState.frameId = requestAnimationFrame(updateAutoScroll);
        };

        document.body.classList.add('has-custom-cursor');

        const handlePointerMove = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;

            const target = event.target instanceof Element ? event.target : null;
            const isEditing = target?.closest('input:not([type="range"]), textarea, select, [contenteditable="true"]');
            const isInteractive = target?.closest('a, button, [role="button"], summary, input[type="range"]');
            const isContactTextField = Boolean(target?.closest('.contact-field input, .contact-field textarea'));

            cursor.style.setProperty('--cursor-x', `${event.clientX}px`);
            cursor.style.setProperty('--cursor-y', `${event.clientY}px`);
            cursor.style.setProperty('--ring-x', `${event.clientX}px`);
            cursor.style.setProperty('--ring-y', `${event.clientY}px`);
            if (autoScrollState) {
                autoScrollState.pointerY = event.clientY;
                const distance = event.clientY - autoScrollState.anchorY;
                cursor.classList.toggle('is-scroll-up', distance < -AUTO_SCROLL_DEAD_ZONE);
                cursor.classList.toggle('is-scroll-down', distance > AUTO_SCROLL_DEAD_ZONE);
            }
            const autoScrolling = autoScrollState !== null;
            cursor.classList.toggle('is-visible', autoScrolling || !isEditing || isContactTextField);
            cursor.classList.toggle('is-interactive', !autoScrolling && (Boolean(isInteractive) || Boolean(target?.closest('.contact-field'))) && !isEditing);
            cursor.classList.toggle('is-text-field', !autoScrolling && isContactTextField);
        };
        const handlePointerDown = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
            cursor.classList.add('is-clicking');

            if (event.button === 1) {
                const target = event.target instanceof Element ? event.target : null;
                if (target?.closest(AUTO_SCROLL_EXCLUDED_TARGETS)) {
                    stopAutoScroll();
                    return;
                }

                event.preventDefault();
                if (autoScrollState) stopAutoScroll();
                else startAutoScroll(event);
                return;
            }

            stopAutoScroll();
        };
        const handlePointerUp = () => cursor.classList.remove('is-clicking');
        const handlePointerOut = (event: PointerEvent) => {
            if (!event.relatedTarget) {
                stopAutoScroll();
                cursor.classList.remove('is-visible', 'is-interactive', 'is-clicking');
            }
        };
        const handleAuxClick = (event: MouseEvent) => {
            if (event.button !== 1) return;
            const target = event.target instanceof Element ? event.target : null;
            if (!target?.closest(AUTO_SCROLL_EXCLUDED_TARGETS)) event.preventDefault();
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') stopAutoScroll();
        };

        document.addEventListener('pointermove', handlePointerMove);
        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('pointerup', handlePointerUp);
        document.addEventListener('pointerout', handlePointerOut);
        document.addEventListener('auxclick', handleAuxClick);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            stopAutoScroll();
            document.body.classList.remove('has-custom-cursor');
            document.removeEventListener('pointermove', handlePointerMove);
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('pointerup', handlePointerUp);
            document.removeEventListener('pointerout', handlePointerOut);
            document.removeEventListener('auxclick', handleAuxClick);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    return (
        <div ref={cursorRef} className="custom-cursor" aria-hidden="true">
            <span className="custom-cursor-ring" />
            <span className="custom-cursor-dot" />
            <span className="custom-cursor-scroll-anchor" />
        </div>
    );
}
