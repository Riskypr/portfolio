// src/components/react-bits/DockNav.tsx
"use client";

import React, { useRef, useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { cn } from "@/src/lib/utils";
import { OPEN_CONTACT_PANEL_EVENT } from "@/src/constants/contact";

interface DockNavProps {
  items: { icon: React.ReactNode; label: string; href: string; isStatic?: boolean; isContact?: boolean }[];
  className?: string;
}

export default function DockNav({ items, className }: DockNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const mouseX = useMotionValue(Infinity);
  const [mounted, setMounted] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [activeSection, setActiveSection] = useState<"home" | "about">("home");
  const scrollTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousScrollY = useRef(0);

  useEffect(() => {
    setMounted(true);

    const updateActiveSection = () => {
      if (pathname !== "/") return;
      const aboutElement = document.getElementById("about");
      if (!aboutElement) {
        setActiveSection("home");
        return;
      }
      const rect = aboutElement.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.45) {
        setActiveSection("about");
      } else {
        setActiveSection("home");
      }
    };

    updateActiveSection();

    const handleScroll = () => {
      updateActiveSection();

      const currentScrollY = window.scrollY;
      const isScrollingDown = currentScrollY > previousScrollY.current;
      previousScrollY.current = currentScrollY;

      if (currentScrollY <= 32 || !isScrollingDown) {
        setIsScrolling(false);
        if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
        scrollTimeout.current = null;
        return;
      }

      setIsScrolling(true);
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
      scrollTimeout.current = setTimeout(() => {
        setIsScrolling(false);
        scrollTimeout.current = null;
      }, 700);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    };
  }, [pathname]);

  const isItemActive = (item: { href: string; isStatic?: boolean; isContact?: boolean }) => {
    if (item.isStatic || item.isContact) return false;
    if (item.href === "/projects" || item.href === "projects") {
      return pathname.startsWith("/projects");
    }
    if (item.href === "/#about" || item.href === "#about") {
      return pathname === "/" && activeSection === "about";
    }
    if (item.href === "/") {
      return pathname === "/" && activeSection === "home";
    }
    return false;
  };

  // Handler fungsi untuk eksekusi smooth scroll & navigasi lintas halaman
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href === "/" && pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      setActiveSection("home");
      return;
    }

    if (href.startsWith("#") || href.startsWith("/#")) {
      e.preventDefault();
      const targetId = href.replace(/^\/?#/, "");

      if (pathname === "/") {
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
          targetElement.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
          if (targetId === "about" || targetId === "home") {
            setActiveSection(targetId);
          }
        }
      } else {
        router.push(`/#${targetId}`);
      }
      return;
    }

    if (href.startsWith("/") && href !== pathname) {
      e.preventDefault();
      router.push(href);
    }
  };

  if (!mounted) {
    return (
      <div className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none mt-4">
        <nav className={cn(
          "pointer-events-auto flex items-center gap-3 px-4 py-3 bg-white/70 backdrop-blur-md border border-neutral-200/80 rounded-4xl shadow-sm h-14",
          className
        )} />
      </div>
    );
  }

  return (
    <div className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none mt-4">
      <motion.nav
        layout
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{
          type: "spring",
          stiffness: 260,
          damping: 20,
          layout: { type: "spring", stiffness: 360, damping: 32 },
        }}
        onMouseMove={(e) => mouseX.set(e.clientX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className={cn(
          "pointer-events-auto flex items-center gap-3 px-3 py-3 bg-white/70 backdrop-blur-md border border-neutral-200/80 rounded-4xl shadow-sm h-14",
          className
        )}
      >
        <AnimatePresence initial={false}>
          {items.map((item, idx) => {
            if (isScrolling && !item.isStatic) return null;

            if (item.isStatic) {
              return (
                <motion.a
                  key={idx}
                  layout
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="flex items-center justify-center h-10 rounded-full hover:bg-neutral-50 border border-transparent hover:border-neutral-200/50 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] px-2 hover:scale-[1.03]"
                >
                  {item.icon}
                  <AnimatePresence initial={false}>
                    {isScrolling && item.label === "Risky Prasetyo" && (
                      <motion.span
                        key="typing-indicator"
                        initial={{ opacity: 0, scale: 0.7, x: -4 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.7, x: -4 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        aria-hidden="true"
                        className="ml-1 flex shrink-0 items-center gap-1 pr-1"
                      >
                        {[0, 1, 2].map((dot) => (
                          <motion.span
                            key={dot}
                            className="block size-1.5 shrink-0 rounded-full bg-neutral-500"
                            animate={{ opacity: [0.35, 1, 0.35], y: [0, -2, 0] }}
                            transition={{ duration: 0.9, repeat: Infinity, delay: dot * 0.15, ease: "easeInOut" }}
                          />
                        ))}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.a>
              );
            }

            return (
              <motion.div
                key={idx}
                layout
                initial={{ opacity: 0, width: 0, scale: 0.85 }}
                animate={{ opacity: 1, width: "auto", scale: 1 }}
                exit={{ opacity: 0, width: 0, scale: 0.85 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center"
              >
                <DockIcon
                  href={item.href}
                  mouseX={mouseX}
                  label={item.label}
                  isActive={isItemActive(item)}
                  onClick={(e) => {
                    if (item.isContact) {
                      e.preventDefault();
                      window.dispatchEvent(new Event(OPEN_CONTACT_PANEL_EVENT));
                      return;
                    }
                    handleNavClick(e, item.href);
                  }}
                >
                  {item.icon}
                </DockIcon>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.nav>
    </div>
  );
}

function DockIcon({
  href,
  mouseX,
  label,
  isActive = false,
  children,
  onClick,
}: {
  href: string;
  mouseX: any;
  label: string;
  isActive?: boolean;
  children: React.ReactNode;
  onClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const distance = useTransform(mouseX, (val: number) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthTransform = useTransform(distance, [-150, 0, 150], [40, 60, 40]);
  const heightTransform = useTransform(distance, [-150, 0, 150], [40, 60, 40]);
  const width = useSpring(widthTransform, { mass: 0.1, stiffness: 180, damping: 12 });
  const height = useSpring(heightTransform, { mass: 0.1, stiffness: 180, damping: 12 });

  return (
    <motion.a
      ref={ref}
      href={href}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      style={{ width, height }}
      className={cn(
        "relative group flex items-center justify-center rounded-4xl border transition-colors duration-300",
        isActive
          ? "text-white border-transparent"
          : "text-neutral-500 hover:text-black hover:bg-neutral-50 border-transparent hover:border-neutral-200/50"
      )}
    >
      {isActive && (
        <motion.span
          layoutId="dock-active-pill"
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          className="absolute inset-0 rounded-4xl bg-neutral-950 shadow-sm"
        />
      )}

      <span className="absolute -bottom-8 scale-0 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] text-[10px] font-mono font-bold tracking-wider uppercase bg-black text-white px-2 py-0.5 rounded-md shadow-sm pointer-events-none whitespace-nowrap z-30">
        {label}
      </span>
      
      <div className="relative z-10 text-base flex items-center justify-center pointer-events-none transition-transform duration-300 group-hover:scale-110">
        {children}
      </div>

      {isActive && (
        <span
          aria-hidden="true"
          className="absolute -bottom-1.5 size-1 rounded-full bg-neutral-950"
        />
      )}
    </motion.a>
  );
}
