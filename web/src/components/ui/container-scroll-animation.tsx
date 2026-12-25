"use client";

// Container Scroll Animation: a framed panel that starts tilted back and stands
// up straight as you scroll past it, while the title above it drifts up.
// Adapted from @manuarora700's component (21st.dev) with this site's colors.
// Visitors who ask for reduced motion get the panel upright and still.
//
// Any ancestor that hides overflow must not be a scroll container, or the
// scroll progress will never move (use overflow-x-clip, not overflow-hidden).

import { useRef, useSyncExternalStore, type ReactNode } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function ContainerScroll({
  titleComponent,
  children,
}: {
  titleComponent: ReactNode;
  children: ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef });
  const isMobile = useMedia("(max-width: 767px)");
  const still = useMedia("(prefers-reduced-motion: reduce)");

  const rotate = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [20, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], still ? [1, 1] : isMobile ? [0.7, 0.9] : [1.05, 1]);
  const translate = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [0, -100]);

  return (
    <div
      ref={containerRef}
      className="relative flex h-[60rem] items-center justify-center p-2 md:h-[80rem] md:p-20"
    >
      <div className="relative w-full py-10 md:py-40" style={{ perspective: "1000px" }}>
        <Header translate={translate}>{titleComponent}</Header>
        <Card rotate={rotate} scale={scale}>
          {children}
        </Card>
      </div>
    </div>
  );
}

function Header({ translate, children }: { translate: MotionValue<number>; children: ReactNode }) {
  return (
    <motion.div style={{ y: translate }} className="mx-auto max-w-5xl text-center">
      {children}
    </motion.div>
  );
}

function Card({
  rotate,
  scale,
  children,
}: {
  rotate: MotionValue<number>;
  scale: MotionValue<number>;
  children: ReactNode;
}) {
  return (
    <motion.div
      style={{
        rotateX: rotate,
        scale,
        boxShadow:
          "0 9px 20px color-mix(in srgb, var(--color-ink) 22%, transparent), 0 37px 37px color-mix(in srgb, var(--color-ink) 18%, transparent), 0 84px 50px color-mix(in srgb, var(--color-ink) 10%, transparent), 0 149px 60px color-mix(in srgb, var(--color-ink) 4%, transparent)",
      }}
      className="mx-auto -mt-12 h-[30rem] w-full max-w-5xl rounded-[30px] bg-harbor p-2 md:h-[40rem] md:p-4"
    >
      <div className="h-full w-full overflow-hidden rounded-[22px] bg-paper md:rounded-2xl">{children}</div>
    </motion.div>
  );
}
