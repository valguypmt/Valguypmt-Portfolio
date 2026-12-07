export type ProjectId = 'simpleAutoBackup' | 'portfolio' | 'studentPortal' | 'sullivanserver';

export type ProjectLogo = string | {
    dark: string;
    light: string;
};

export type Project = {
    id: ProjectId;
    title: string;
    description: string;
    technologies: string[];
    image: string;
    logo?: ProjectLogo;
    repository: string;
    deployment?: string;
};

export type ProjectSelectorProps = {
    selectedProjectId: ProjectId;
    onSelect: (project: Project) => void;
};
