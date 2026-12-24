import type { Project } from './projectTypes';

export const project: Project = {
    id: 'simpleAutoBackup',
    title: 'Simple Auto Backup',
    description: 'A Windows program for creating manual and scheduled backups of the files and folders you care about.',
    technologies: ['Window program', 'C#', '.NET 10', 'WPF'],
    image: '/assets/images/projects/backup.webp',
    logo: {
        dark: '/assets/images/projects/logo-backup-dark.webp',
        light: '/assets/images/projects/logo-backup-light.webp'
    },
    repository: 'https://github.com/valguypmt/Simple-Auto-Backup'
};