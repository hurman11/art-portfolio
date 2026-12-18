"use client";

import { useEffect, type ReactNode } from "react";

export interface SmoothScrollProps {
  children: ReactNode;
}

export function SmoothScroll({ children }: SmoothScrollProps): ReactNode {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "smooth";

    return (): void => {
      root.style.scrollBehavior = previousScrollBehavior;
    };
  }, []);

  return <>{children}</>;
}

export default SmoothScroll;