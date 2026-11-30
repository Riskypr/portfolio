// src/components/react-bits/FolderShowcase.tsx
"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom"; 
import { motion, AnimatePresence } from "framer-motion";
import { X, Code, ArrowUpRight, ChevronLeft, ChevronRight, RotateCw, ExternalLink, ArrowRight, Layers } from "lucide-react";
import ExpandableText from "./ExpandableText";


interface ProjectData {
    title: string;
    category: string;
    desc: string;
    tech: string[];
    images: string[];   
    liveUrl?: string | null;
    repoUrl?: string;
    pushedAt?: string;
    stars?: number;
    forks?: number;
    language?: string | null;
}

interface FolderShowcaseProps {
    project: ProjectData;
}

export default function FolderShowcase({ project }: FolderShowcaseProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [currentImgIdx, setCurrentImgIdx] = useState(0);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [mounted, setMounted] = useState(false); 
    const [showFullDesc, setShowFullDesc] = useState(false);
    useEffect(() => {
        setMounted(true);
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setIsOpen(false);
        };
        if (isOpen) window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const currentImage = project.images[currentImgIdx] || "";
    const isPlaceholderImage = currentImage.includes("project-placeholder");
    const displayUrl = project.liveUrl
        ? project.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")
        : project.repoUrl
            ? project.repoUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")
            : `${project.title.toLowerCase().replace(/\s+/g, "-")}.app`;
    const primaryActionUrl = project.liveUrl || project.repoUrl || "#";
    const formattedPushDate = project.pushedAt
        ? new Date(project.pushedAt).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
        })
        : null;
    const techList = project.tech.length > 0 ? project.tech : [project.category];

    const nextImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setCurrentImgIdx((prev) => (prev === project.images.length - 1 ? 0 : prev + 1));
    };

    const prevImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setCurrentImgIdx((prev) => (prev === 0 ? project.images.length - 1 : prev - 1));
    };

    return (
        <>
            <motion.div
                whileHover={{ y: -6 }}
                onClick={() => {
                    setCurrentImgIdx(0); 
                    setIsOpen(true);
                }}
                className="w-full text-left bg-white rounded-2xl overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-all duration-300 cursor-pointer group flex flex-col"
            >
                <div className="relative w-full overflow-hidden bg-neutral-100 border-b border-neutral-100 rounded-2xl">
                    <motion.div
                        className="w-full h-full relative"
                        style={{ perspective: 1000 }}
                        onMouseMove={(e) => {
                            const el = e.currentTarget;
                            const rect = el.getBoundingClientRect();
                            const width = rect.width;
                            const height = rect.height;

                            const xTilt = e.clientX - rect.left - width / 2;
                            const yTilt = e.clientY - rect.top - height / 2;
                            el.style.transform = `rotateY(${(xTilt / width) * 14}deg) rotateX(${-(yTilt / height) * 14}deg) scale(1.02)`;

                            const xPos = e.clientX - rect.left;
                            const yPos = e.clientY - rect.top;
                            setMousePos({ x: xPos, y: yPos });
                        }}
                        onMouseLeave={(e) => {
                            const el = e.currentTarget;
                            el.style.transform = "rotateY(0deg) rotateX(0deg) scale(1)";
                        }}
                    >
                        <img
                            src={project.images[0]}
                            alt={project.title}
                            className="w-full h-full object-cover transition-transform duration-300 pointer-events-none"
                        />

                        <div
                            className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t pointer-events-none z-10"
                            style={{
                                maskImage: 'linear-gradient(to top, black 20%, transparent 100%)',
                                WebkitMaskImage: 'linear-gradient(to top, black 20%, transparent 100%)'
                            }}
                        />  

                        <div
                            className="absolute opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20 pointer-events-none whitespace-nowrap"
                            style={{
                                left: mousePos.x,
                                top: mousePos.y,
                                transform: "translate(-50%, -50%) translateZ(40px)", 
                                transition: "opacity 0.2s ease, transform 0.05s ease-out", 
                            }}
                        >
                            <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/50 shadow-[0_8px_24px_rgba(0,0,0,0.15)]">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-black">
                                    {project.title}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Info Konten */}
                <div className="py-5 px-1 flex justify-between items-end gap-4 bg-white flex-grow">
                    <div className="flex flex-col gap-1 max-w-[70%]">
                        <h3 className="text-base font-medium text-black tracking-tight leading-tight">
                            {project.title}
                        </h3>
                        <p className="text-[11px] text-neutral-400 truncate">
                            {project.tech.join(" • ")}
                        </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 text-xs font-medium tracking-wider text-neutral-400 group-hover:text-black transition-colors duration-200 pb-0.5">
                        <span>View Project</span>
                        <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                    </div>
                </div>
            </motion.div>
            

            {mounted && createPortal(
                <AnimatePresence>
                    {isOpen && (
                        <div className="fixed inset-0 z-[999] flex items-end md:items-center justify-center p-0 md:p-4">
                            {/* Latar Belakang Blur */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsOpen(false)}
                                className="fixed inset-0 bg-black/75 backdrop-blur-sm"
                            />

                            {/* Konten Kotak Modal */}
                            <motion.div
                                initial={{ y: 40, opacity: 0, scale: 0.98 }}
                                animate={{ y: 0, opacity: 1, scale: 1 }}
                                exit={{ y: 40, opacity: 0, scale: 0.98 }}
                                transition={{ type: "spring", damping: 28, stiffness: 320 }}
                                className="relative z-10 flex max-h-[92vh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_24px_70px_rgba(0,0,0,0.28)] md:rounded-[28px]"
                            >
                                {/* Mobile Drag Handle */}
                                <div className="flex justify-center pt-2.5 pb-0.5 md:hidden">
                                    <span className="h-1 w-9 rounded-full bg-neutral-200" />
                                </div>

                                {/* Header Modal */}
                                <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-4 py-3.5 sm:px-6 sm:py-4">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-900 text-white shadow-sm md:rounded-full">
                                            <Layers className="size-4" />
                                        </div>
                                        <div className="min-w-0 text-left">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h4 className="truncate text-base font-bold tracking-tight text-neutral-950">
                                                    {project.title}
                                                </h4>
                                                <span className="inline-flex items-center rounded-full border border-neutral-200/80 bg-neutral-100 px-2.5 py-0.5 text-[10px] font-medium text-neutral-600">
                                                    {project.category}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 truncate text-xs text-neutral-500">
                                                {techList.slice(0, 4).join(" · ")}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setIsOpen(false)}
                                        aria-label="Tutup modal"
                                        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-500 transition-colors hover:bg-neutral-50 hover:text-black"
                                    >
                                        <X className="size-4" />
                                    </button>
                                </div>

                                {/* Body Scrollable */}
                                <div className="flex flex-col gap-4 overflow-y-auto px-4 py-4 text-left sm:gap-5 sm:px-6 sm:py-5">
                                    {/* Dark Browser Mockup Preview */}
                                    <div className="overflow-hidden rounded-2xl border border-neutral-800/80 bg-[#141416] text-white shadow-inner">
                                        {/* Top Browser Bar */}
                                        <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5">
                                            <div className="flex items-center gap-1.5">
                                                <span className="size-2.5 rounded-full bg-neutral-700" />
                                                <span className="size-2.5 rounded-full bg-neutral-700" />
                                                <span className="size-2.5 rounded-full bg-neutral-700" />
                                            </div>
                                            <span className="max-w-[65%] truncate font-mono text-[11px] text-neutral-400">
                                                {displayUrl}
                                            </span>
                                            <RotateCw className="size-3.5 text-neutral-500" />
                                        </div>

                                        {/* Preview Content */}
                                        {!isPlaceholderImage ? (
                                            <div className="relative aspect-[16/9] w-full overflow-hidden bg-neutral-900 group/carousel">
                                                <motion.img
                                                    key={currentImgIdx}
                                                    src={currentImage}
                                                    alt={`${project.title} screenshot ${currentImgIdx + 1}`}
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    transition={{ duration: 0.2 }}
                                                    className="h-full w-full object-cover"
                                                />
                                                {project.images.length > 1 && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={prevImage}
                                                            aria-label="Previous image"
                                                            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/60 p-1.5 text-white/80 opacity-0 backdrop-blur transition hover:text-white group-hover/carousel:opacity-100"
                                                        >
                                                            <ChevronLeft className="size-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={nextImage}
                                                            aria-label="Next image"
                                                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/60 p-1.5 text-white/80 opacity-0 backdrop-blur transition hover:text-white group-hover/carousel:opacity-100"
                                                        >
                                                            <ChevronRight className="size-4" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="px-3 py-6 sm:px-5 sm:py-10">
                                                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                                                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-2.5 sm:p-3">
                                                        <div className="flex items-center justify-between gap-1.5">
                                                            <span className="text-[8px] font-semibold uppercase tracking-wider text-neutral-400 sm:text-[9px]">
                                                                Status
                                                            </span>
                                                            <span className="text-[10px] font-bold text-white sm:text-[11px]">
                                                                {project.liveUrl ? "Live" : "Repo"}
                                                            </span>
                                                        </div>
                                                        <div className="mt-2.5 space-y-1.5 sm:mt-3">
                                                            <div className="h-1.5 w-4/5 rounded-full bg-white/[0.07]" />
                                                            <div className="h-1.5 w-3/5 rounded-full bg-white/[0.04]" />
                                                        </div>
                                                    </div>

                                                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-2.5 sm:p-3">
                                                        <div className="flex items-center justify-between gap-1.5">
                                                            <span className="text-[8px] font-semibold uppercase tracking-wider text-neutral-400 sm:text-[9px]">
                                                                Stack
                                                            </span>
                                                            <span className="truncate text-[10px] font-bold text-white sm:text-[11px]">
                                                                {project.language || techList[0] || "Web"}
                                                            </span>
                                                        </div>
                                                        <div className="mt-2.5 space-y-1.5 sm:mt-3">
                                                            <div className="h-1.5 w-full rounded-full bg-white/[0.07]" />
                                                            <div className="h-1.5 w-2/3 rounded-full bg-white/[0.04]" />
                                                        </div>
                                                    </div>

                                                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-2.5 sm:p-3">
                                                        <div className="flex items-center justify-between gap-1.5">
                                                            <span className="text-[8px] font-semibold uppercase tracking-wider text-neutral-400 sm:text-[9px]">
                                                                {project.stars !== undefined ? "Stars" : "Tags"}
                                                            </span>
                                                            <span className="text-[10px] font-bold text-white sm:text-[11px]">
                                                                {project.stars !== undefined ? project.stars : techList.length}
                                                            </span>
                                                        </div>
                                                        <div className="mt-2.5 space-y-1.5 sm:mt-3">
                                                            <div className="h-1.5 w-3/4 rounded-full bg-white/[0.07]" />
                                                            <div className="h-1.5 w-1/2 rounded-full bg-white/[0.04]" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Bottom Browser Bar */}
                                        <div className="flex items-center justify-between border-t border-white/[0.05] px-3.5 py-2 text-[10px] sm:px-4 sm:py-2.5 sm:text-[11px]">
                                            <span className="inline-flex items-center gap-1.5 font-mono text-neutral-400">
                                                <span className="size-1.5 rounded-full bg-emerald-400 md:hidden" />
                                                Status: {project.liveUrl ? "Production Live" : "Public Repository"}
                                            </span>
                                            <span className="inline-flex items-center gap-1.5 font-medium text-white">
                                                <span className="hidden size-1.5 rounded-full bg-white md:inline-block" />
                                                {project.repoUrl ? "GitHub Sync" : "Featured Build"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Ringkasan Proyek */}
                                    <div>
                                        <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-400">
                                            Ringkasan Proyek
                                        </span>
                                        <div className="mt-2">
                                            <ExpandableText text={project.desc} />
                                        </div>
                                    </div>

                                    {/* 3 Info Cards */}
                                    <div>
                                        <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-400 md:hidden">
                                            Metrik Kunci
                                        </span>
                                        <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                                            <div className="rounded-2xl border border-neutral-200/70 bg-neutral-50/90 p-2.5 sm:p-3.5">
                                                <span className="block truncate text-[9px] font-semibold uppercase tracking-wider text-neutral-400 sm:text-[10px]">
                                                    {formattedPushDate ? "Last Push" : "Status"}
                                                </span>
                                                <p className="mt-1 truncate text-xs font-bold text-neutral-950 sm:text-sm">
                                                    {formattedPushDate || (project.liveUrl ? "Live App" : "Showcase")}
                                                </p>
                                                <span className="mt-0.5 block truncate text-[10px] text-neutral-500 sm:text-[11px]">
                                                    {project.repoUrl ? "GitHub Synced" : "Production"}
                                                </span>
                                            </div>

                                            <div className="rounded-2xl border border-neutral-200/70 bg-neutral-50/90 p-2.5 sm:p-3.5">
                                                <span className="block truncate text-[9px] font-semibold uppercase tracking-wider text-neutral-400 sm:text-[10px]">
                                                    Stack
                                                </span>
                                                <p className="mt-1 truncate text-xs font-bold text-neutral-950 sm:text-sm">
                                                    {project.language || techList[0] || "Web"}
                                                </p>
                                                <span className="mt-0.5 block truncate text-[10px] text-neutral-500 sm:text-[11px]">
                                                    {techList.length} {techList.length > 1 ? "Techs" : "Tech"}
                                                </span>
                                            </div>

                                            <div className="rounded-2xl border border-neutral-200/70 bg-neutral-50/90 p-2.5 sm:p-3.5">
                                                <span className="block truncate text-[9px] font-semibold uppercase tracking-wider text-neutral-400 sm:text-[10px]">
                                                    {project.stars !== undefined ? "Community" : "Access"}
                                                </span>
                                                <p className="mt-1 truncate text-xs font-bold text-neutral-950 sm:text-sm">
                                                    {project.stars !== undefined ? `${project.stars} Stars` : "Public"}
                                                </p>
                                                <span className="mt-0.5 block truncate text-[10px] text-neutral-500 sm:text-[11px]">
                                                    {project.forks !== undefined ? `${project.forks} Forks` : "Open Access"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Teknologi Digunakan */}
                                    <div>
                                        <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-400">
                                            Teknologi Digunakan
                                        </span>
                                        <div className="mt-2.5 flex flex-wrap gap-2">
                                            {techList.map((techItem, index) => (
                                                <span
                                                    key={index}
                                                    className="rounded-xl border border-neutral-200/80 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-800"
                                                >
                                                    {techItem}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Footer Action Bar */}
                                <div className="flex flex-col-reverse gap-2.5 border-t border-neutral-100 bg-white px-4 py-3.5 sm:px-6 sm:py-4 md:flex-row md:items-center md:justify-between">
                                    <div className="flex w-full items-center gap-2 md:w-auto">
                                        <button
                                            type="button"
                                            onClick={() => setIsOpen(false)}
                                            className="flex-1 cursor-pointer rounded-full border border-neutral-200 bg-white px-3.5 py-2.5 text-center text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-black md:flex-none md:rounded-xl md:py-2"
                                        >
                                            Tutup
                                        </button>

                                        {project.repoUrl && (
                                            <a
                                                href={project.repoUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-neutral-800 transition-colors hover:bg-neutral-50 hover:text-black md:flex-none md:rounded-xl md:py-2"
                                            >
                                                <Code className="size-3.5" />
                                                <span>GitHub</span>
                                            </a>
                                        )}

                                        {project.liveUrl && (
                                            <a
                                                href={project.liveUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-neutral-800 transition-colors hover:bg-neutral-50 hover:text-black md:flex-none md:rounded-xl md:py-2"
                                            >
                                                <ExternalLink className="size-3.5" />
                                                <span>Live Demo</span>
                                            </a>
                                        )}
                                    </div>

                                    {primaryActionUrl !== "#" && (
                                        <a
                                            href={primaryActionUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 md:w-auto md:py-2.5"
                                        >
                                            <span>{project.liveUrl ? "Kunjungi Live Demo" : "Lihat Repository"}</span>
                                            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                                        </a>
                                    )}
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </>
    );
}
