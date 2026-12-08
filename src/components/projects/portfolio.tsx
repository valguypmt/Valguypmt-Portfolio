import type { Project } from './projectTypes';

export const project: Project = {
    id: 'portfolio',
    title: 'My Personal Portfolio',
    description: 'My personal portfolio website, featuring information about me, my journey, projects, and ways to get in touch!',
    technologies: ['Website', 'Lenis', 'React', 'TypeScript', 'Vite', 'Three.js', 'HTML5', 'CSS3'],
    image: '/assets/images/projects/portfolio.webp',
    logo: {
        dark: '/assets/images/logo-dark.webp',
        light: '/assets/images/logo-light.webp'
    },
    repository: 'https://github.com/valguypmt/Valguypmt-Portfolio',
    deployment: '/'
};