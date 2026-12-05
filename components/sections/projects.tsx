"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type FocusEvent } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, Github, PanelsTopLeft } from "lucide-react";
import { useLanguage } from "@/providers/language-provider";
import { useLenis } from "@/providers/smooth-scroll-provider";
import { useMediaQuery, BREAKPOINTS } from "@/hooks/use-media-query";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { ProjectModal } from "@/components/modals/project-modal";
import type { ProjectItem } from "@/types/project";

const filters = ["all", "web", "ai"] as const;
type ProjectFilter = (typeof filters)[number];

export default function Projects() {
    const { content, dict } = useLanguage();
    const lenis = useLenis();
    const wideViewport = useMediaQuery(`${BREAKPOINTS.xl} and (min-height: 600px)`);
    const reduceMotion = useReducedMotion();
    const horizontal = wideViewport && !reduceMotion;
    const sectionRef = useRef<HTMLElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const projectOpener = useRef<HTMLButtonElement>(null);
    const [trackSize, setTrackSize] = useState({ range: 0, height: 0 });
    const [filter, setFilter] = useState<ProjectFilter>("all");
    const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const projects = content.projects.filter((project) => filter === "all" || project.group === filter);

    useEffect(() => {
        const track = trackRef.current;
        if (!horizontal || !track) return;

        const measure = () => {
            const range = Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
            const height = range + window.innerHeight;
            setTrackSize((previous) => previous.range === range && previous.height === height ? previous : { range, height });
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(track);
        window.addEventListener("resize", measure);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, [horizontal]);

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start start", "end end"],
    });
    const x = useTransform(scrollYProgress, [0, 1], [0, -trackSize.range]);
    const smoothX = useSpring(x, { stiffness: 400, damping: 60, restDelta: 0.5 });

    function scrollToTrackOffset(offset: number) {
        if (!sectionRef.current) return;
        const top = window.scrollY + sectionRef.current.getBoundingClientRect().top + offset;
        if (lenis) lenis.scrollTo(top, { immediate: true });
        else window.scrollTo({ top, behavior: "instant" });
    }

    function changeFilter(value: ProjectFilter) {
        if (filter === value) return;
        if (horizontal) {
            scrollToTrackOffset(0);
            smoothX.jump(0);
        }
        setFilter(value);
    }

    function revealFocusedCard(event: FocusEvent<HTMLButtonElement>) {
        if (!horizontal || !event.currentTarget.matches(":focus-visible")) return;
        const { left, right, width } = event.currentTarget.getBoundingClientRect();
        const viewport = document.documentElement.clientWidth;
        if (left >= 0 && right <= viewport) return;

        const centered = -smoothX.get() + left + (width - viewport) / 2;
        const offset = Math.min(trackSize.range, Math.max(0, centered));
        scrollToTrackOffset(offset);
        smoothX.jump(-offset);
    }

    const heading = (
        <div className="flex max-w-lg flex-col items-start gap-4">
            <span className="title-counter text-primary">[003]</span>
            <h2 className="title" id="projects-title">{dict.title.projects}</h2>
            <p className="max-w-sm text-base leading-relaxed text-muted-foreground md:text-lg">{dict.projectsIntro}</p>
            <div className="mt-1 flex flex-wrap gap-2" role="group" aria-label={dict.projectsGallery.label}>
                {filters.map((value) => (
                    <button
                        type="button"
                        key={value}
                        aria-pressed={value === filter}
                        aria-controls="project-gallery"
                        onClick={() => changeFilter(value)}
                        className="min-h-10 cursor-pointer rounded border border-border px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-pressed:border-primary/65 aria-pressed:bg-primary/10 aria-pressed:text-primary"
                    >
                        {dict.projectsGallery.filters[value]}
                    </button>
                ))}
            </div>
            <a
                className="inline-flex min-h-10 items-center gap-2 text-sm text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                href="https://github.com/admoujta?tab=repositories"
                target="_blank"
                rel="noreferrer"
            >
                <Github size={15} aria-hidden="true" />
                {dict.projectsGallery.github}
                <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            {horizontal && (
                <span className="mt-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                    <ArrowDown size={15} className="text-primary" aria-hidden="true" />{dict.projectsScrollText}
                </span>
            )}
        </div>
    );

    const cards = projects.map((project) => (
        <ProjectCard
            key={project.id}
            project={project}
            actionLabel={dict.projectsGallery.open}
            onFocus={revealFocusedCard}
            onOpen={(button) => {
                projectOpener.current = button;
                setSelectedProject(project);
                setIsModalOpen(true);
            }}
        />
    ));

    return (
        <section
            ref={sectionRef}
            data-slot="projects"
            aria-labelledby="projects-title"
            className={horizontal ? "relative [overflow-anchor:none]" : "relative py-16 md:py-24 lg:py-32"}
            style={horizontal && trackSize.height ? { height: trackSize.height } : undefined}
        >
            {horizontal ? (
                <div className="sticky top-0 flex h-screen w-full items-center overflow-clip pt-12">
                    <motion.div ref={trackRef} style={{ x: smoothX }} className="flex w-max items-center gap-8 px-container">
                        <div className="w-[min(34vw,36rem)] shrink-0 pr-6">
                            <BlurReveal>{heading}</BlurReveal>
                        </div>
                        <div id="project-gallery" className="project-track flex items-center gap-6">
                            {cards}
                        </div>
                    </motion.div>
                </div>
            ) : (
                <div className="container mx-auto px-container">
                    <div className="mb-8">{heading}</div>
                    <div id="project-gallery" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6">
                        {cards}
                    </div>
                </div>
            )}

            <ProjectModal
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                project={selectedProject}
                onCloseAutoFocus={(event) => {
                    event.preventDefault();
                    projectOpener.current?.focus();
                }}
            />
        </section>
    );
}

type ProjectCardProps = {
    project: ProjectItem;
    actionLabel: string;
    onOpen: (button: HTMLButtonElement) => void;
    onFocus: (event: FocusEvent<HTMLButtonElement>) => void;
};

function ProjectCard({ project, actionLabel, onOpen, onFocus }: ProjectCardProps) {
    return (
        <article className="project-card group relative isolate flex min-h-64 shrink-0 flex-col justify-between overflow-hidden border border-border bg-card px-4 py-4 transition-colors hover:border-primary/60 focus-within:border-primary sm:px-6 sm:py-6">
            {project.image ? (
                <Image
                    src={project.image}
                    alt=""
                    fill
                    sizes="(max-width: 639px) 100vw, 48vw"
                    className="-z-20 object-cover object-top opacity-80 transition-transform duration-500 group-hover:scale-[1.035] motion-reduce:transition-none"
                />
            ) : (
                <div className="project-cover-grid absolute inset-0 -z-20 grid place-items-center text-primary/65" aria-hidden="true">
                    <PanelsTopLeft className="mb-8 size-20 sm:size-28" strokeWidth={1} />
                </div>
            )}
            <div className="absolute inset-0 -z-10 bg-linear-to-t from-background via-background/65 to-background/20" aria-hidden="true" />

            <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="bg-background/90 px-2 py-1 font-mono text-xs font-medium text-primary">{project.category}</p>
                <p className="bg-background/90 px-2 py-1 font-mono text-xs text-muted-foreground">{project.year}</p>
            </div>

            <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="text-2xl font-bold leading-tight tracking-tight text-foreground md:text-3xl xl:text-4xl">{project.title}</h3>
                    <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
                        {project.stack.slice(0, 3).map((name) => <li key={name}>{name}</li>)}
                    </ul>
                </div>
                <span className="grid size-10 shrink-0 place-items-center border border-primary/40 bg-background/80 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground" aria-hidden="true">
                    <ArrowUpRight size={18} />
                </span>
            </div>

            <button
                type="button"
                className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-primary"
                aria-label={`${actionLabel} — ${project.title}`}
                aria-haspopup="dialog"
                onClick={(event) => onOpen(event.currentTarget)}
                onFocus={onFocus}
            />
        </article>
    );
}
