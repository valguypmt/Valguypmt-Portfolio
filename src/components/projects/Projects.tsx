import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { usePortfolio } from '../../PortfolioContext';
import { ArrowIcon, GitHubIcon, GlobeIcon } from '../Icons';
import { project as backupProject } from './backup';
import { project as ctuManagementProject } from './ctu-ms';
import { project as portfolioProject } from './portfolio';
import { project as sullivanProject } from './sullivan';
import type { Project, ProjectSelectorProps } from './projectTypes';

const projectCards: Project[] = [
    backupProject,
    portfolioProject,
    ctuManagementProject,
    sullivanProject
];

export default function ProjectsSection() {
    const { t } = usePortfolio();
    const [activeProject, setActiveProject] = useState<Project>(projectCards[0]);
    const projectSelectorRef = useRef<HTMLDivElement | null>(null);
    const [hasSelectorOverflow, setHasSelectorOverflow] = useState(false);

    const selectProject = (project: Project) => {
        if (project.id === activeProject.id) return;
        setActiveProject(project);
    };

    useLayoutEffect(() => {
        const selector = projectSelectorRef.current;
        const track = selector?.querySelector<HTMLDivElement>('.project-selector-track');
        if (!selector || !track) return;

        const updateOverflow = () => {
            setHasSelectorOverflow(track.scrollWidth > selector.clientWidth + 1);
        };

        updateOverflow();
        const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateOverflow);
        resizeObserver?.observe(selector);
        resizeObserver?.observe(track);
        window.addEventListener('resize', updateOverflow);

        return () => {
            resizeObserver?.disconnect();
            window.removeEventListener('resize', updateOverflow);
        };
    }, []);

    const scrollProjectSelector = (direction: -1 | 1) => {
        const selector = projectSelectorRef.current;
        const track = selector?.querySelector<HTMLDivElement>('.project-selector-track');
        if (!track) return;

        track.scrollBy({
            left: direction * track.clientWidth * 0.75,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });
    };

    const projectSelector = (
        <div ref={projectSelectorRef} className={`project-selector${hasSelectorOverflow ? ' has-overflow' : ''}`} role="group" aria-label={t('projects.selectorLabel')}>
            {hasSelectorOverflow && (
                <button
                    className="project-selector-control"
                    type="button"
                    aria-label={t('projects.previousProject')}
                    onClick={() => scrollProjectSelector(-1)}
                >
                    <span className="project-selector-triangle project-selector-triangle-previous" aria-hidden="true" />
                </button>
            )}
            <div className="project-selector-track">
                {projectCards.map(project => (
                    <ProjectSelectorButton
                        key={project.id}
                        project={project}
                        selectedProjectId={activeProject.id}
                        onSelect={selectProject}
                    />
                ))}
            </div>
            {hasSelectorOverflow && (
                <button
                    className="project-selector-control"
                    type="button"
                    aria-label={t('projects.nextProject')}
                    onClick={() => scrollProjectSelector(1)}
                >
                    <span className="project-selector-triangle" aria-hidden="true" />
                </button>
            )}
        </div>
    );

    return (
        <section id="projects" className="projects-section" aria-labelledby="projects-title">
            <div className="focus-scene-frame">
                <div className="projects-panel">
                    <div className="projects-heading">
                        <div>
                            <h2 id="projects-title">{t('projects.title')}</h2>
                            <p className="projects-eyebrow">{t('projects.eyebrow')}</p>
                        </div>
                        <a className="projects-all-link" href="https://github.com/valguypmt" target="_blank" rel="noopener noreferrer">
                            <GitHubIcon />
                            <span>{t('projects.more')}</span>
                            <ArrowIcon diagonal />
                        </a>
                    </div>
                    <ProjectCard project={activeProject} selector={projectSelector} />
                </div>
            </div>
        </section>
    );
}

type ProjectCardProps = {
    project: Project;
    selector: ReactNode;
};

const PROJECT_TRANSITION_DURATION = 240;

type TransitionPhase = 'idle' | 'exiting' | 'entering';

function ProjectCard({ project, selector }: ProjectCardProps) {
    const { messages, t } = usePortfolio();
    const [displayedProject, setDisplayedProject] = useState(project);
    const displayedProjectRef = useRef(project);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageRevealEnabled, setImageRevealEnabled] = useState(true);
    const [transitionPhase, setTransitionPhase] = useState<TransitionPhase>('idle');
    const transitionTimeoutRef = useRef<number | null>(null);

    useEffect(() => {
        if (transitionTimeoutRef.current !== null) {
            window.clearTimeout(transitionTimeoutRef.current);
            transitionTimeoutRef.current = null;
        }

        if (project.id === displayedProjectRef.current.id) {
            setTransitionPhase('idle');
            return;
        }

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            displayedProjectRef.current = project;
            setDisplayedProject(project);
            setImageLoaded(false);
            setTransitionPhase('idle');
            return;
        }

        setTransitionPhase('exiting');
        transitionTimeoutRef.current = window.setTimeout(() => {
            displayedProjectRef.current = project;
            setDisplayedProject(project);
            setImageLoaded(false);
            setTransitionPhase('entering');
            transitionTimeoutRef.current = window.setTimeout(() => {
                transitionTimeoutRef.current = null;
                setTransitionPhase('idle');
            }, PROJECT_TRANSITION_DURATION);
        }, PROJECT_TRANSITION_DURATION);

        return () => {
            if (transitionTimeoutRef.current !== null) {
                window.clearTimeout(transitionTimeoutRef.current);
                transitionTimeoutRef.current = null;
            }
        };
    }, [project]);

    const transitionClass = transitionPhase === 'idle' ? '' : ` is-project-${transitionPhase}`;

    return (
        <article className="project-card">
            <div className="project-card-copy">
                <div className={`project-card-details${transitionClass}`}>
                    <h3 className="project-card-title">{displayedProject.title}</h3>
                    <p className="project-card-description">{displayedProject.description}</p>
                    <div className="project-card-tech" role="list" aria-label={messages.projects.technologiesLabel}>
                        {displayedProject.technologies.map(technology => (
                            <span role="listitem" key={technology}>{technology}</span>
                        ))}
                    </div>
                    <div className="project-card-links" role="group" aria-label={messages.projects.linksLabel}>
                        <a className="project-card-link hero-button project-card-link-repository" href={displayedProject.repository} target="_blank" rel="noopener noreferrer">
                            <GitHubIcon />
                            <span>{t('projects.viewRepository')}</span>
                        </a>
                        {displayedProject.deployment && (
                            <a className="project-card-link hero-button project-card-link-deployment" href={displayedProject.deployment} target="_blank" rel="noopener noreferrer">
                                <GlobeIcon />
                                <span>{t('projects.viewDeployment')}</span>
                            </a>
                        )}
                    </div>
                </div>
                {selector}
            </div>
            <div
                className={`project-card-banner${transitionClass}${imageRevealEnabled ? ' card-media-reveal' : ''}${imageLoaded ? ' has-image-loaded' : ''}`}
                aria-hidden="true"
                onAnimationEnd={event => {
                    if (event.animationName === 'card-text-enter') setImageRevealEnabled(false);
                }}
            >
                <img
                    className={`project-card-image${imageLoaded ? ' is-loaded' : ''}`}
                    src={displayedProject.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onLoad={() => setImageLoaded(true)}
                />
            </div>
        </article>
    );
}

type ProjectSelectorButtonProps = ProjectSelectorProps & {
    project: Project;
};

function ProjectSelectorButton({ project, selectedProjectId, onSelect }: ProjectSelectorButtonProps) {
    const title = project.title;
    const initials = title
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word[0])
        .join('');

    return (
        <button
            className={`project-selector-button${project.id === selectedProjectId ? ' is-active' : ''}`}
            type="button"
            aria-label={title}
            aria-pressed={project.id === selectedProjectId}
            title={title}
            onClick={() => onSelect(project)}
        >
            {typeof project.logo === 'string' ? (
                <img src={project.logo} alt="" loading="lazy" decoding="async" />
            ) : project.logo ? (
                <>
                    <img className="project-selector-logo-theme project-selector-logo-dark" src={project.logo.dark} alt="" loading="lazy" decoding="async" />
                    <img className="project-selector-logo-theme project-selector-logo-light" src={project.logo.light} alt="" loading="lazy" decoding="async" />
                </>
            ) : (
                <span aria-hidden="true">{initials}</span>
            )}
        </button>
    );
}
