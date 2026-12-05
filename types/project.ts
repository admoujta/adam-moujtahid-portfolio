export type ProjectItem = {
    id: string;
    group: string;
    title: string;
    category: string;
    year: string;
    description: string;
    image?: string;
    imageAlt?: string;
    demo?: string;
    repo: string;
    stack: string[];
};
