import { useLayoutEffect } from 'react';

export default function HeroReveal() {
    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

        const body = document.body;
        const targets = document.querySelectorAll<HTMLElement>('#navbar, #hero');
        body.classList.add('intro-pending');
        let startFrame = 0;
        let finishTimer = 0;

        const clearIntroStyles = () => {
            targets.forEach(target => {
                target.style.removeProperty('--intro-delay');
                target.style.removeProperty('--intro-tilt');
            });
        };

        startFrame = requestAnimationFrame(() => {
            targets.forEach((target, index) => {
                target.style.setProperty('--intro-delay', `${420 + index * 90}ms`);
                target.style.setProperty('--intro-tilt', index % 2 === 0 ? '-4deg' : '4deg');
            });
            body.classList.remove('intro-pending');
            body.classList.add('intro-active');
            finishTimer = window.setTimeout(() => {
                body.classList.remove('intro-active');
                clearIntroStyles();
            }, 1450);
        });

        return () => {
            cancelAnimationFrame(startFrame);
            window.clearTimeout(finishTimer);
            body.classList.remove('intro-pending', 'intro-active');
            clearIntroStyles();
        };
    }, []);

    return null;
}