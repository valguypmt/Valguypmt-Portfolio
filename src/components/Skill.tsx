import {
    siArchlinux,
    siCss,
    siDebian,
    siDotnet,
    siGit,
    siGithub,
    siHtml5,
    siJavascript,
    siNodedotjs,
    siLinuxmint,
    siPopos,
    siPython,
    siReact,
    siSupabase,
    siTypescript,
    siUbuntu,
    siVercel,
    siVite,
    siThreedotjs,
    type SimpleIcon
} from 'simple-icons';
import { usePortfolio } from '../PortfolioContext';

const technologyIcons: Record<string, SimpleIcon> = {
    arch: siArchlinux,
    archlinux: siArchlinux,
    css: siCss,
    debian: siDebian,
    net: siDotnet,
    git: siGit,
    github: siGithub,
    html: siHtml5,
    javascript: siJavascript,
    linuxmint: siLinuxmint,
    nodejs: siNodedotjs,
    popos: siPopos,
    python: siPython,
    react: siReact,
    supabase: siSupabase,
    typescript: siTypescript,
    ubuntu: siUbuntu,
    threejs: siThreedotjs,
    vercel: siVercel,
    vite: siVite
};

function TechnologyLogo({ name }: { name: string }) {
    const key = name.toLowerCase().replace(/[\s.]+/g, '');
    const icon = technologyIcons[key];
    if (key === 'sql') {
        return (
            <svg className="skills-tech-logo" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
                <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
            </svg>
        );
    }

    if (icon) {
        return (
            <svg className="skills-tech-logo" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                <path d={icon.path} />
            </svg>
        );
    }

    const mark = key === 'c#' ? 'C#' : key === 'vscode' ? 'VS' : name.slice(0, 2).toUpperCase();
    return <span className="skills-tech-logo skills-tech-monogram" aria-hidden="true">{mark}</span>;
}

export default function SkillsSection() {
    const { language, messages, t } = usePortfolio();
    const linuxTitle = language === 'vi' ? 'Linux Distros' : 'Linux Distros';
    const linuxDistributions = ['Ubuntu', 'Arch', 'Linux Mint', 'Pop!_OS', 'Debian'];

    return (
        <section id="skills" className="skills-section" aria-labelledby="skills-title">
            <div className="cinematic-scene-frame">
                <div className="skills-panel">
                    <header className="skills-heading">
                        <h2 id="skills-title">{t('skills.title')}</h2>
                        <p className="skills-eyebrow">{t('skills.eyebrow')}</p>
                    </header>
                    <div className="skills-stack">
                        {messages.skills.stackGroups.map(group => (
                            <article className="skills-stack-group" key={group.title}>
                                <h3>{group.title}</h3>
                                <ul>
                                    {group.items.map(item => (
                                        <li key={item}>
                                            <TechnologyLogo name={item} />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </article>
                        ))}
                        <article className="skills-stack-group">
                            <h3>{linuxTitle}</h3>
                            <ul>
                                {linuxDistributions.map(distribution => (
                                    <li key={distribution}>
                                        <TechnologyLogo name={distribution} />
                                        <span>{distribution}</span>
                                    </li>
                                ))}
                            </ul>
                        </article>
                    </div>
                    <section className="skills-learning-section" aria-labelledby="skills-learning-title">
                        <h3 className="skills-section-label" id="skills-learning-title">{t('skills.learningLabel')}</h3>
                        <div className="skills-learning-grid">
                            {messages.skills.learningGroups.map(group => (
                                <article className="skills-learning-group" key={group.title}>
                                    <h4>{group.title}</h4>
                                    <p>{group.items.join(' · ')}</p>
                                </article>
                            ))}
                        </div>
                    </section>
                    <div className="skills-next">
                        <h3 className="skills-section-label">{t('skills.nextLabel')}</h3>
                        <ul>
                            {messages.skills.nextItems.map(item => <li key={item}>{item}</li>)}
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
}