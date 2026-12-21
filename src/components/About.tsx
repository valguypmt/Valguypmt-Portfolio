import { useEffect, useRef } from 'react';
import { usePortfolio } from '../PortfolioContext';

const facts = ['name', 'age', 'major', 'education', 'location', 'interests'] as const;

export default function AboutCard({ animationsEnabled }: { animationsEnabled: boolean }) {
    const { t } = usePortfolio();

    return (
        <section id="about-me" className="about-me-section" aria-labelledby="about-me-title">
            <div className="focus-scene-frame">
                <div className="about-me-panel">
                    <div className="about-me-content">
                        <p className="about-me-eyebrow">{t('about.eyebrow')}</p>
                        <h2 id="about-me-title" className="about-me-title">
                            <span className="about-me-title-first">{t('about.titleFirst')}</span>
                            <br />
                            <span>{t('about.titleSecond')}</span>
                        </h2>
                        <p className="about-me-copy">{t('about.copy')}</p>
                    </div>
                    <dl className="about-me-facts" aria-label={t('about.factsLabel')}>
                        {facts.map(fact => (
                            <div className="about-me-fact" key={fact}>
                                <dt>{t(`about.facts.${fact}Label`)}</dt>
                                <dd>{t(`about.facts.${fact}Value`)}</dd>
                            </div>
                        ))}
                    </dl>
                    <JourneyTimeline animationsEnabled={animationsEnabled} />
                </div>
            </div>
        </section>
    );
}

function JourneyTimeline({ animationsEnabled }: { animationsEnabled: boolean }) {
    const { messages, t } = usePortfolio();
    const sectionRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (!animationsEnabled) return undefined;
        const section = sectionRef.current;
        if (!section) return undefined;
        const milestones = Array.from(section.querySelectorAll<HTMLLIElement>('.journey-milestone'));
        const duration = 2100;
        section.style.setProperty('--journey-duration', `${duration}ms`);
        section.style.setProperty('--journey-last-point', `${((milestones.length - 1) / milestones.length) * 100}%`);
        milestones.forEach((milestone, index) => {
            const progress = milestones.length > 1 ? index / (milestones.length - 1) : 0;
            const delay = 120 + (0.08 + 0.8 * progress) * duration;
            milestone.style.setProperty('--journey-delay', `${delay}ms`);
        });

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

        section.classList.add('journey-animation-ready');
        if (!('IntersectionObserver' in window)) {
            section.classList.add('is-visible');
            return undefined;
        }

        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                section.classList.add('is-visible');
                observer.disconnect();
            }
        }, { threshold: 0.2 });
        observer.observe(section);

        return () => observer.disconnect();
    }, [animationsEnabled]);

    return (
        <section ref={sectionRef} id="journey" className="journey-section">
            <div className="journey-panel">
                <div className="journey-track-scroll" role="region" aria-label={t('journey.timelineLabel')} tabIndex={0}>
                    <ol className="journey-track">
                        {messages.journey.milestones.map((milestone, index) => (
                            <li className="journey-milestone" key={`${milestone.year}-${index}`}>
                                <span className="journey-year">{milestone.year}</span>
                                <h3>{milestone.title}</h3>
                                <p>{milestone.description}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
}
