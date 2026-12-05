import Image from "next/image";
import { ExternalLink, Github } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ShineButton } from "@/components/ui/shine-button";
import { useLenisModal } from "@/hooks/use-lenis-modal";
import { useLanguage } from "@/providers/language-provider";
import type { ProjectItem } from "@/types/project";

interface ProjectModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCloseAutoFocus: (event: Event) => void;
    project: ProjectItem | null;
}

export function ProjectModal({ open, onOpenChange, onCloseAutoFocus, project }: ProjectModalProps) {
    useLenisModal(open);
    const { dict } = useLanguage();

    if (!project) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                onCloseAutoFocus={onCloseAutoFocus}
                className="flex max-h-[90dvh] w-[95vw] flex-col gap-0 border-border/80 bg-background p-0 sm:max-w-[800px]"
            >
                <div className="absolute inset-x-0 top-0 z-10 h-px bg-linear-to-r from-transparent via-primary/60 to-transparent" />
                <div className="min-h-0 overflow-y-auto px-5 py-6 sm:p-8" data-lenis-prevent="true">
                    <DialogHeader className="gap-3 pr-8 text-left">
                        <p className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider text-primary">
                            {project.category}
                            <span className="text-muted-foreground" aria-hidden="true">/</span>
                            <span className="text-muted-foreground">{project.year}</span>
                        </p>
                        <DialogTitle className="text-2xl leading-tight tracking-tight sm:text-4xl">{project.title}</DialogTitle>
                        <DialogDescription className="max-w-xl text-base leading-relaxed">{project.description}</DialogDescription>
                    </DialogHeader>

                    <ul className="mt-5 flex flex-wrap gap-2" aria-label={dict.technologies}>
                        {project.stack.map((tech) => (
                            <li key={tech} className="rounded border border-border/80 bg-secondary/40 px-2.5 py-1 font-mono text-xs text-foreground/85">
                                {tech}
                            </li>
                        ))}
                    </ul>

                    <div className="mt-5 flex flex-wrap gap-3">
                        <ShineButton
                            href={project.repo}
                            className="h-11 border-primary/50 bg-primary px-5 text-primary-foreground hover:bg-background hover:text-primary"
                            shineClassName="w-8 bg-background/20"
                        >
                            <span className="relative z-10 flex items-center gap-2 text-sm font-semibold">
                                <Github size={16} aria-hidden="true" />
                                {dict.sourceCode}
                            </span>
                        </ShineButton>
                        {project.demo && (
                            <ShineButton href={project.demo} className="h-11 bg-secondary/40 px-5 text-foreground">
                                <span className="relative z-10 flex items-center gap-2 text-sm font-semibold">
                                    {dict.liveDemo}
                                    <ExternalLink size={16} aria-hidden="true" />
                                </span>
                            </ShineButton>
                        )}
                    </div>

                    {project.image && (
                        <div className="relative mt-6 aspect-4/3 overflow-hidden rounded border border-border bg-card sm:aspect-16/10">
                            <Image
                                src={project.image}
                                alt={project.imageAlt ?? project.title}
                                fill
                                sizes="(max-width: 639px) 90vw, 730px"
                                className="object-contain"
                            />
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
