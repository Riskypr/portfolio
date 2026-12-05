"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Disc3, Eye, EyeOff, Headphones, ListMusic, Pause, Play, X } from "lucide-react";
import TiltedCard from "../react-bits/TiltedCard";

const TRACKS = [
    {
        id: "merry-christmas",
        title: "Merry Christmas, Please Don't Call",
        artist: "Bleachers",
        src: "/audio/Merry%20Christmas,%20Please%20Don't%20.m4a",
        lyrics: "/lyrics/Bleachers%20-%20Merry%20Christmas%2C%20Please%20Don%27t%20Call.lrc",
    },
    {
        id: "sekian-terima-kasih",
        title: "Sekian, Terima Kasih",
        artist: "Lealona & The Jeblogs",
        src: "/audio/Sekian,%20Terima%20Kasih.m4a",
        lyrics: "/lyrics/Lealona%20%26%20The%20Jeblogs%20-%20Sekian,%20Terima%20Kasih.lrc",
    },
    {
        id: "about-you",
        title: "About You",
        artist: "The 1975",
        src: "/audio/The%201975%20-%20About%20You.m4a",
        lyrics: "/lyrics/The%201975%20-%20About%20You.lrc",
    },
] as const;

type LyricLine = { time: number; text: string };
type Track = (typeof TRACKS)[number];

function parseLyrics(lrc: string): LyricLine[] {
    return lrc
        .split(/\r?\n/)
        .flatMap((line) => {
            const timestamps = [...line.matchAll(/\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g)];
            const text = line.replace(/\[[^\]]+\]/g, "").trim();

            if (!text || timestamps.length === 0) return [];

            return timestamps.map(([, minutes, seconds, fraction = "0"]) => ({
                time: Number(minutes) * 60 + Number(seconds) + Number(`0.${fraction}`),
                text,
            }));
        })
        .sort((a, b) => a.time - b.time);
}

const KEYWORD_WORDS = new Set([
    "and", "or", "but", "to", "of", "in", "on", "for", "with", "that", "this",
    "the", "is", "are", "was", "were", "if", "so", "cause", "please", "never",
    "dan", "yang", "di", "ke", "dari", "untuk", "dengan", "tapi", "namun",
    "dalam", "tak", "jangan", "bukan", "saja", "masih", "lagi",
]);

const PRONOUN_WORDS = new Set([
    "i", "you", "we", "me", "my", "your", "our", "they", "them", "he", "she",
    "aku", "kamu", "kita", "dia", "ku", "mu", "sendiri",
]);

const CONTENT_PALETTE = [
    "text-[#82aaff]",
    "text-[#c3e88d]",
    "text-[#eeffff]",
    "text-[#f78c6c]",
];

function renderStyledLyric(text: string, isActive: boolean, lyricIndex: number) {
    const tokens = text.split(/(\s+|[,.;:?!'"()-]+)/g);
    let wordCounter = 0;

    return tokens.map((token, idx) => {
        if (!token) return null;

        if (/^\s+$/.test(token)) {
            return <span key={idx}>{token}</span>;
        }

        if (/^[,.;:?!'"()-]+$/.test(token)) {
            return (
                <span key={idx} className={isActive ? "text-[#89ddff]" : "text-white/30"}>
                    {token}
                </span>
            );
        }

        const lower = token.toLowerCase();
        const currentWordIndex = wordCounter;
        wordCounter += 1;

        if (!isActive) {
            const mutedClass = currentWordIndex === 0 ? "text-white/45" : "text-white/35";
            return (
                <span key={idx} className={mutedClass}>
                    {token}
                </span>
            );
        }

        if (KEYWORD_WORDS.has(lower)) {
            return (
                <span key={idx} className="text-[#c792ea]">
                    {token}
                </span>
            );
        }

        if (PRONOUN_WORDS.has(lower)) {
            return (
                <span key={idx} className="text-[#f07178]">
                    {token}
                </span>
            );
        }

        if (/^[A-Z][a-z]+/.test(token) && currentWordIndex > 0) {
            return (
                <span key={idx} className="text-[#ffcb6b]">
                    {token}
                </span>
            );
        }

        const colorClass = CONTENT_PALETTE[(lyricIndex + currentWordIndex) % CONTENT_PALETTE.length];
        return (
            <span key={idx} className={colorClass}>
                {token}
            </span>
        );
    });
}

export default function MusicPlayer() {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [selectedTrack, setSelectedTrack] = useState<Track>(TRACKS[0]);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isRadioVisible, setIsRadioVisible] = useState(false);
    const [isCardFlipped, setIsCardFlipped] = useState(false);
    const [isMobilePlaylistOpen, setIsMobilePlaylistOpen] = useState(false);
    const [showLyrics, setShowLyrics] = useState(true);
    const [currentTime, setCurrentTime] = useState(0);
    const [lyrics, setLyrics] = useState<LyricLine[]>([]);
    const [lyricsTrackId, setLyricsTrackId] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        fetch(selectedTrack.lyrics, { signal: controller.signal })
            .then((response) => (response.ok ? response.text() : ""))
            .then((lrc) => {
                setLyrics(lrc ? parseLyrics(lrc) : []);
                setLyricsTrackId(selectedTrack.id);
            })
            .catch(() => {
                // Lyrics are optional; the player remains usable without them.
                if (!controller.signal.aborted) {
                    setLyrics([]);
                    setLyricsTrackId(selectedTrack.id);
                }
            });

        return () => controller.abort();
    }, [selectedTrack]);

    const activeLyricIndex = lyricsTrackId === selectedTrack.id
        ? lyrics.reduce((activeIndex, line, index) => line.time <= currentTime ? index : activeIndex, -1)
        : -1;
    const activeLyric = activeLyricIndex >= 0 ? lyrics[activeLyricIndex] : null;
    const visibleLyrics = activeLyricIndex >= 0
        ? lyrics.slice(Math.max(0, activeLyricIndex - 2), activeLyricIndex + 1)
        : [];
    const activeCode = activeLyric ? activeLyric.text : "";
    const typingKey = activeLyric ? `${selectedTrack.id}:${activeLyric.time}` : "";
    const [typedCodeState, setTypedCodeState] = useState({ key: "", value: "" });
    const typedCode = typedCodeState.key === typingKey ? typedCodeState.value : "";

    useEffect(() => {
        if (!activeCode || !typingKey) return;

        let character = 0;
        let timeout: ReturnType<typeof setTimeout>;
        const typeNextCharacter = () => {
            character += 1;
            setTypedCodeState({ key: typingKey, value: activeCode.slice(0, character) });
            if (character < activeCode.length) {
                timeout = setTimeout(typeNextCharacter, 18);
            }
        };

        timeout = setTimeout(typeNextCharacter, 18);
        return () => clearTimeout(timeout);
    }, [activeCode, typingKey]);

    const togglePlayback = async () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
            return;
        }

        try {
            await audio.play();
        } catch {
            setIsPlaying(false);
        }
    };

    const chooseTrack = async (track: Track) => {
        if (track.id === selectedTrack.id) {
            await togglePlayback();
            return;
        }

        const audio = audioRef.current;
        if (!audio) return;

        audio.pause();
        audio.src = track.src;
        audio.load();
        setSelectedTrack(track);
        setCurrentTime(0);
        setLyricsTrackId(null);

        try {
            await audio.play();
        } catch {
            setIsPlaying(false);
        }
    };

    return (
        <div className="fixed bottom-5 right-5 z-[60] flex w-max max-w-[calc(100vw-2.5rem)] flex-col items-end sm:bottom-7 sm:right-7">
            <audio
                ref={audioRef}
                src={selectedTrack.src}
                preload="none"
                loop
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onError={() => setIsPlaying(false)}
                onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
                onSeeked={(event) => setCurrentTime(event.currentTarget.currentTime)}
                onEnded={() => setCurrentTime(0)}
            />

            {isPlaying && showLyrics && activeLyric && (
                <div
                    key={selectedTrack.id}
                    aria-live="polite"
                    aria-atomic="false"
                    className="mb-3 w-[min(23rem,calc(100vw-2.5rem))] animate-lyric-enter overflow-hidden rounded-2xl border border-white/10 bg-[#111214]/95 text-left text-white shadow-[0_18px_55px_rgba(0,0,0,0.32)] backdrop-blur-2xl"
                >
                    <div className="flex h-9 items-center justify-between border-b border-white/[0.07] bg-white/[0.03] px-3">
                        <div className="flex items-center gap-1.5">
                            <span className="size-2 rounded-full bg-[#ff5f57]" />
                            <span className="size-2 rounded-full bg-[#febc2e]" />
                            <span className="size-2 rounded-full bg-[#28c840]" />
                            <span className="ml-2 rounded-t-md border-x border-t border-white/[0.08] border-t-[#82aaff] bg-[#111214] px-2.5 py-1 font-mono text-[9px] text-white/80">
                                {selectedTrack.id}.lrc
                            </span>
                        </div>
                        <span className="font-mono text-[8px] uppercase tracking-wider text-white/30">
                            UTF-8
                        </span>
                    </div>

                    <div className="overflow-hidden py-2 font-mono text-[10px] leading-[1.8] tracking-tight sm:text-[11px]">
                        <div className="flex items-start gap-2.5 px-3 text-[#676e95] italic sm:px-4">
                            <span className="w-5 shrink-0 select-none border-r border-white/[0.06] pr-2 text-right not-italic text-white/20">
                                00
                            </span>
                            <span className="truncate pl-1">
                                // {selectedTrack.artist} - {selectedTrack.title}
                            </span>
                        </div>
                        <AnimatePresence initial={false} mode="popLayout">
                            {visibleLyrics.map((line, index) => {
                                const lyricIndex = Math.max(0, activeLyricIndex - visibleLyrics.length + 1) + index;
                                const isActive = lyricIndex === activeLyricIndex;
                                const displayLyric = isActive ? typedCode : line.text;

                                return (
                                    <motion.div
                                        key={`${selectedTrack.id}-${lyricIndex}`}
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                                        aria-current={isActive ? "true" : undefined}
                                        className={`flex items-start gap-2.5 px-3 transition-colors duration-300 sm:px-4 ${
                                            isActive ? "bg-white/[0.06] text-white" : "text-white/35"
                                        }`}
                                    >
                                        <span
                                            className={`w-5 shrink-0 select-none border-r border-white/[0.06] pr-2 text-right tabular-nums ${
                                                isActive ? "text-[#89ddff]" : "text-white/20"
                                            }`}
                                        >
                                            {String(lyricIndex + 1).padStart(2, "0")}
                                        </span>
                                        <span className={`min-w-0 flex-1 break-words border-l border-white/[0.07] ${lyricIndex % 3 === 1 ? "pl-4" : "pl-2.5"}`}>
                                            {renderStyledLyric(displayLyric, isActive, lyricIndex)}
                                            {isActive && <span className="ml-0.5 inline-block h-[1em] w-[6px] translate-y-[2px] animate-pulse bg-[#89ddff]/80" />}
                                        </span>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                    <div className="flex items-center justify-between border-t border-white/[0.07] bg-white/[0.025] px-3 py-1.5 font-mono text-[8px] text-white/45 sm:px-4">
                        <span className="max-w-[75%] truncate">{selectedTrack.artist} · {selectedTrack.title}</span>
                        <span>Ln {String(activeLyricIndex + 1).padStart(2, "0")}/{String(lyrics.length).padStart(2, "0")}</span>
                    </div>
                </div>
            )}
            <section aria-label="Music player">
                {isRadioVisible ? (
                    <>
                <div className="hidden md:block">
                    <TiltedCard
                        className="h-[300px] w-[260px] rounded-[22px] border border-white/80 bg-white/90 text-neutral-900 shadow-[0_24px_70px_rgba(0,0,0,0.18)] backdrop-blur-2xl"
                        flipped={isCardFlipped}
                        onFlipChange={setIsCardFlipped}
                        backContent={
                            <div className="flex h-full flex-col bg-white/95 p-4 text-neutral-900">
                                <div className="mb-3 pr-20">
                                    <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-neutral-500">Portfolio radio</span>
                                    <h2 className="mt-1 text-sm font-semibold">Choose a track</h2>
                                    <p className="mt-0.5 text-[10px] text-neutral-400">Select a song to play</p>
                                </div>
                                <div className="space-y-1.5 overflow-y-auto pr-0.5">
                                    {TRACKS.map((track, index) => {
                                        const isSelected = track.id === selectedTrack.id;

                                        return (
                                            <button
                                                key={track.id}
                                                type="button"
                                                onClick={() => void chooseTrack(track)}
                                                aria-label={`${isSelected && isPlaying ? "Pause" : "Play"} ${track.title} by ${track.artist}`}
                                                aria-pressed={isSelected}
                                                className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 ${
                                                    isSelected ? "bg-neutral-950 text-white" : "hover:bg-neutral-100"
                                                }`}
                                            >
                                                <span className={`flex size-7 shrink-0 items-center justify-center rounded-full ${isSelected ? "bg-white/15" : "bg-neutral-100"}`}>
                                                    {isSelected && isPlaying ? <Pause className="size-3 fill-current" /> : isSelected ? <Play className="ml-0.5 size-3 fill-current" /> : <span className="text-[9px] font-medium text-neutral-500">{String(index + 1).padStart(2, "0")}</span>}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-[11px] font-semibold">{track.title}</span>
                                                    <span className={`mt-0.5 block truncate text-[9px] ${isSelected ? "text-white/60" : "text-neutral-400"}`}>{track.artist}</span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                                <div className="mt-auto border-t border-neutral-100 pt-3 text-center text-[9px] text-neutral-400">
                                    Klik kartu untuk kembali ke pemutar
                                </div>
                            </div>
                        }
                    >
                        <div className="flex h-full flex-col p-4">
                            <div className="mb-2.5 flex items-center gap-1.5 pr-20 text-[9px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                                <Headphones className="size-3" />
                                Portfolio radio
                            </div>

                            <div className="relative flex h-[128px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-neutral-50 via-neutral-100 to-neutral-200">
                                <span aria-hidden="true" className="absolute size-28 rounded-full bg-neutral-400/20 blur-2xl" />
                                <div
                                    aria-label="Vinyl record illustration"
                                    className={`relative flex size-[112px] items-center justify-center rounded-full border border-white/10 shadow-[0_10px_24px_rgba(0,0,0,0.28)] ${isPlaying ? "animate-[spin_8s_linear_infinite]" : ""}`}
                                    style={{ background: "repeating-radial-gradient(circle, #29292d 0 2px, #17171a 3px 5px, #242428 6px 7px)" }}
                                >
                                    <span className="absolute inset-[12px] rounded-full border border-white/10" />
                                    <span className="absolute inset-[22px] rounded-full border border-white/10" />
                                    <span className="absolute inset-[32px] rounded-full border border-white/10" />
                                    <span className="relative flex size-[40px] items-center justify-center rounded-full bg-gradient-to-br from-neutral-200 to-neutral-300 text-neutral-900 shadow-inner">
                                        <Disc3 className="size-5" />
                                        <span className="absolute size-1 rounded-full bg-neutral-950" />
                                    </span>
                                </div>
                                <span className="absolute bottom-2 right-2 text-[7px] font-semibold uppercase tracking-[0.2em] text-neutral-500/80">
                                    {isPlaying ? "Now spinning" : "Vinyl selection"}
                                </span>
                            </div>

                            <div className="mt-2.5 min-w-0">
                                <span className="block text-[8px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                                    {isPlaying ? "Now playing" : "Selected track"}
                                </span>
                                <p className="mt-0.5 truncate text-xs font-semibold leading-snug">{selectedTrack.title}</p>
                                <p className="mt-0.5 truncate text-[10px] text-neutral-500">{selectedTrack.artist}</p>
                            </div>

                            <div className="mt-auto flex items-center justify-between border-t border-neutral-100 pt-2.5">
                                <button
                                    type="button"
                                    onClick={togglePlayback}
                                    aria-label={isPlaying ? "Pause music" : "Play music"}
                                    aria-pressed={isPlaying}
                                    className="flex items-center gap-1.5 rounded-full bg-neutral-950 px-4 py-2 text-[9px] font-semibold tracking-wide text-white transition hover:bg-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2"
                                >
                                    {isPlaying ? <Pause className="size-3 fill-current" /> : <Play className="ml-0.5 size-3 fill-current" />}
                                    {isPlaying ? "PAUSE" : "PLAY MUSIC"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowLyrics((visible) => !visible)}
                                    aria-label={showLyrics ? "Hide lyrics" : "Show lyrics"}
                                    aria-pressed={showLyrics}
                                    title={showLyrics ? "Hide lyrics" : "Show lyrics"}
                                    className="flex size-8 items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
                                >
                                    {showLyrics ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsRadioVisible(false)}
                                    aria-label="Hide Portfolio radio"
                                    title="Hide Portfolio radio"
                                    className="flex size-8 items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
                                >
                                    <X className="size-3.5" />
                                </button>
                            </div>
                        </div>
                    </TiltedCard>
                </div>

                <div className="flex flex-col items-end gap-2.5 md:hidden">
                    <AnimatePresence>
                        {isMobilePlaylistOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                className="w-[min(17rem,calc(100vw-2.5rem))] rounded-[22px] border border-white/80 bg-white/95 p-4 text-left text-neutral-900 shadow-[0_20px_50px_rgba(0,0,0,0.18)] backdrop-blur-2xl"
                            >
                                <div className="mb-3 flex items-start justify-between gap-2">
                                    <div>
                                        <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                                            Portfolio radio
                                        </span>
                                        <h2 className="mt-0.5 text-sm font-semibold">Choose a track</h2>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setIsMobilePlaylistOpen(false)}
                                        aria-label="Tutup playlist"
                                        className="flex size-7 shrink-0 items-center justify-center rounded-full border border-neutral-200/80 bg-white text-neutral-500 transition hover:text-neutral-950"
                                    >
                                        <X className="size-3.5" />
                                    </button>
                                </div>

                                <div className="max-h-52 space-y-1.5 overflow-y-auto pr-0.5">
                                    {TRACKS.map((track, index) => {
                                        const isSelected = track.id === selectedTrack.id;

                                        return (
                                            <button
                                                key={track.id}
                                                type="button"
                                                onClick={() => void chooseTrack(track)}
                                                aria-label={`${isSelected && isPlaying ? "Pause" : "Play"} ${track.title} by ${track.artist}`}
                                                aria-pressed={isSelected}
                                                className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 ${
                                                    isSelected ? "bg-neutral-950 text-white" : "hover:bg-neutral-100"
                                                }`}
                                            >
                                                <span className={`flex size-7 shrink-0 items-center justify-center rounded-full ${isSelected ? "bg-white/15" : "bg-neutral-100"}`}>
                                                    {isSelected && isPlaying ? (
                                                        <Pause className="size-3 fill-current" />
                                                    ) : isSelected ? (
                                                        <Play className="ml-0.5 size-3 fill-current" />
                                                    ) : (
                                                        <span className="text-[9px] font-medium text-neutral-500">
                                                            {String(index + 1).padStart(2, "0")}
                                                        </span>
                                                    )}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-[11px] font-semibold">{track.title}</span>
                                                    <span className={`mt-0.5 block truncate text-[9px] ${isSelected ? "text-white/60" : "text-neutral-400"}`}>
                                                        {track.artist}
                                                    </span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="flex items-center gap-2">
                        {isPlaying && (
                            <button
                                type="button"
                                onClick={() => setShowLyrics((visible) => !visible)}
                                aria-label={showLyrics ? "Hide lyrics" : "Show lyrics"}
                                aria-pressed={showLyrics}
                                title={showLyrics ? "Hide lyrics" : "Show lyrics"}
                                className="flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-200/80 bg-white/90 text-neutral-600 shadow-[0_8px_30px_rgba(0,0,0,0.10)] backdrop-blur-xl transition-all duration-200 hover:border-neutral-300 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2"
                            >
                                {showLyrics ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => setIsMobilePlaylistOpen((open) => !open)}
                            aria-label="Pilih playlist"
                            aria-expanded={isMobilePlaylistOpen}
                            title="Playlist"
                            className={`flex size-10 shrink-0 items-center justify-center rounded-full border shadow-[0_8px_30px_rgba(0,0,0,0.10)] backdrop-blur-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2 ${
                                isMobilePlaylistOpen
                                    ? "border-neutral-950 bg-neutral-950 text-white"
                                    : "border-neutral-200/80 bg-white/90 text-neutral-600 hover:border-neutral-300 hover:text-neutral-950"
                            }`}
                        >
                            <ListMusic className="size-4" />
                        </button>

                        <button
                            type="button"
                            onClick={togglePlayback}
                            aria-label={isPlaying ? "Pause music" : "Play music"}
                            aria-pressed={isPlaying}
                            className={`group flex shrink-0 items-center gap-3 rounded-full border border-neutral-200/80 bg-white/90 text-left shadow-[0_8px_30px_rgba(0,0,0,0.10)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-[0_12px_36px_rgba(0,0,0,0.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2 ${
                                isPlaying ? "w-[172px] justify-start py-2.5 pl-3 pr-4" : "w-10 justify-center p-0"
                            }`}
                        >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white transition-transform duration-300 group-hover:scale-105">
                                {isPlaying ? <Pause className="size-4 fill-current" /> : <Play className="ml-0.5 size-4 fill-current" />}
                            </span>
                            {isPlaying && (
                                <span className="min-w-0 flex-1">
                                    <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-neutral-900">
                                        NOW PLAYING
                                        <Disc3 className="size-3 animate-spin text-neutral-400" style={{ animationDuration: "4s" }} />
                                    </span>
                                    <span className="mt-0.5 block truncate text-[10px] text-neutral-400">{selectedTrack.title}</span>
                                </span>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setIsMobilePlaylistOpen(false);
                                setIsRadioVisible(false);
                            }}
                            aria-label="Hide Portfolio radio"
                            title="Hide Portfolio radio"
                            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-200/80 bg-white/90 text-neutral-500 shadow-[0_8px_30px_rgba(0,0,0,0.10)] backdrop-blur-xl transition hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2"
                        >
                            <X className="size-4" />
                        </button>
                    </div>
                </div>
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={() => setIsRadioVisible(true)}
                        aria-label="Show Portfolio radio"
                        title="Show Portfolio radio"
                        className="group flex size-12 items-center justify-center rounded-full border border-white/80 bg-white/95 text-neutral-800 shadow-[0_12px_36px_rgba(0,0,0,0.16)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-[0_16px_42px_rgba(0,0,0,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2"
                    >
                        <Headphones className={`size-5 ${isPlaying ? "animate-pulse" : ""}`} />
                    </button>
                )}
            </section>
        </div>
    );
}
