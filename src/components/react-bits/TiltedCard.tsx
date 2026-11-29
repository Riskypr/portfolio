"use client";

import { useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent, type ReactNode } from "react";
import { RotateCw } from "lucide-react";

type TiltedCardProps = {
    children: ReactNode;
    backContent?: ReactNode;
    flipped?: boolean;
    onFlipChange?: (flipped: boolean) => void;
    className?: string;
    style?: CSSProperties;
    maxTilt?: number;
};

/** A lightweight Tailwind-friendly take on React Bits' cursor-tilting card. */
export default function TiltedCard({ children, backContent, flipped, onFlipChange, className = "", style, maxTilt = 9 }: TiltedCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [internalFlipped, setInternalFlipped] = useState(false);
    const isFlipped = flipped ?? internalFlipped;

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType !== "mouse") return;
        const card = cardRef.current;
        if (!card) return;

        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        const rotateX = (0.5 - y) * maxTilt * 2;
        const rotateY = (x - 0.5) * maxTilt * 2;

        card.style.setProperty("--tilt-x", `${rotateX}deg`);
        card.style.setProperty("--tilt-y", `${rotateY}deg`);
        card.style.setProperty("--glare-x", `${x * 100}%`);
        card.style.setProperty("--glare-y", `${y * 100}%`);
        card.dataset.tilting = "true";
    };

    const resetTilt = () => {
        const card = cardRef.current;
        if (!card) return;
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
        card.dataset.tilting = "false";
    };

    const setFlipped = (nextFlipped: boolean) => {
        setInternalFlipped(nextFlipped);
        onFlipChange?.(nextFlipped);
    };

    const toggleFlip = () => setFlipped(!isFlipped);

    const handleCardClick = (event: ReactMouseEvent<HTMLDivElement>) => {
        if ((event.target as HTMLElement).closest("button, a, input, select, textarea")) return;
        if (backContent) toggleFlip();
    };

    return (
        <div className="[perspective:1000px]" style={{ perspective: "1000px" }}>
            <div
                ref={cardRef}
                onPointerMove={handlePointerMove}
                onPointerLeave={resetTilt}
                onClick={handleCardClick}
                data-flipped={isFlipped}
                className={`group relative isolate overflow-visible transition-transform duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none [transform:rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] ${className}`}
                style={style}
            >
                <div
                    className="relative h-full w-full rounded-[inherit] transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none"
                    style={{
                        transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                        transformStyle: "preserve-3d",
                    }}
                >
                    {/* Front face */}
                    <div
                        className="absolute inset-0 h-full w-full rounded-[inherit]"
                        style={{
                            backfaceVisibility: "hidden",
                            WebkitBackfaceVisibility: "hidden",
                        }}
                    >
                        {children}
                        {backContent && (
                            <button
                                type="button"
                                onClick={toggleFlip}
                                aria-label="Buka playlist"
                                className="absolute right-3 top-3 z-30 flex items-center gap-1.5 rounded-full border border-neutral-200/80 bg-white/90 px-3 py-2 text-[10px] font-semibold text-neutral-600 shadow-sm backdrop-blur transition hover:bg-white hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
                            >
                                <RotateCw className="size-3" />
                                Playlist
                            </button>
                        )}
                    </div>
                    {/* Back face */}
                    {backContent && (
                        <div
                            className="absolute inset-0 h-full w-full overflow-hidden rounded-[inherit]"
                            style={{
                                transform: "rotateY(180deg)",
                                backfaceVisibility: "hidden",
                                WebkitBackfaceVisibility: "hidden",
                            }}
                        >
                            {backContent}
                            <button
                                type="button"
                                onClick={toggleFlip}
                                aria-label="Kembali ke pemutar"
                                className="absolute right-3 top-3 z-30 flex items-center gap-1.5 rounded-full border border-neutral-200/80 bg-white/90 px-3 py-2 text-[10px] font-semibold text-neutral-600 shadow-sm backdrop-blur transition hover:bg-white hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
                            >
                                <RotateCw className="size-3" />
                                Pemutar
                            </button>
                        </div>
                    )}
                </div>
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 transition-opacity duration-300 [background:radial-gradient(circle_at_var(--glare-x,50%)_var(--glare-y,50%),rgba(255,255,255,0.2),transparent_45%)] group-data-[tilting=true]:opacity-100"
                />
            </div>
        </div>
    );
}
