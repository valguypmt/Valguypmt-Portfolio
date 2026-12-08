import { useEffect } from 'react';

export default function CardsReveal() {
    useEffect(() => {
        const targets = Array.from(document.querySelectorAll(
            '.about-me-panel, .skills-panel, .projects-panel, .contact-panel, .project-card, .section-box',
        ));
        if (!targets.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
            return undefined;
        }

        targets.forEach(target => target.classList.add('scroll-reveal'));
        document.documentElement.classList.add('has-scroll-reveal');

        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        targets.forEach(target => observer.observe(target));

        return () => {
            observer.disconnect();
            document.documentElement.classList.remove('has-scroll-reveal');
        };
    }, []);

    return null;
}