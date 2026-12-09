import { useEffect } from 'react';

export default function CardsReveal() {
    useEffect(() => {
        const targets = Array.from(document.querySelectorAll(
            '.about-me-panel, .skills-panel, .projects-panel, .contact-panel, .project-card, .footer-shell, .section-box',
        ));
        if (!targets.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
            return undefined;
        }

        const textSelectors = new Map<string, string>([
            ['about-me-panel', '.about-me-content > *, .about-me-fact'],
            ['skills-panel', '.skills-heading > *, .skills-stack-group, .skills-learning-section > .skills-section-label, .skills-learning-group, .skills-next > *'],
            ['projects-panel', '.projects-heading > *'],
            ['project-card', '.project-card-details > *'],
            ['contact-panel', '.contact-heading > *, .contact-field, .contact-links h3, .contact-social-link, .contact-submit'],
        ]);

        targets.forEach(target => target.classList.add('scroll-reveal'));
        targets.forEach(target => {
            const selector = Array.from(textSelectors).find(([className]) => target.classList.contains(className))?.[1];
            if (selector) {
                target.querySelectorAll<HTMLElement>(selector).forEach((item, index) => {
                    item.classList.add('card-text-reveal');
                    item.style.setProperty('--card-text-delay', `${index * 65}ms`);
                    item.style.setProperty('--card-text-focus-delay', `${140 + index * 115}ms`);
                });
            }

            if (target.classList.contains('project-card')) {
                const selector = target.querySelector<HTMLElement>('.project-selector');
                selector?.classList.add('card-text-reveal');
                selector?.style.setProperty('--card-text-delay', '260ms');
                selector?.style.setProperty('--card-text-focus-delay', '600ms');
            }
        });
        document.documentElement.classList.add('has-scroll-reveal');

        const markTextRevealComplete = (event: AnimationEvent) => {
            if (
                event.animationName !== 'card-text-enter'
                || !(event.target instanceof HTMLElement)
                || !event.target.classList.contains('card-text-reveal')
            ) {
                return;
            }
            event.target.classList.add('has-finished-reveal');
        };
        document.addEventListener('animationend', markTextRevealComplete);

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
            document.removeEventListener('animationend', markTextRevealComplete);
            document.documentElement.classList.remove('has-scroll-reveal');
        };
    }, []);

    return null;
}