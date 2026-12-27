# DSA Compass — Animation & Motion Report

**Date:** 2026-12-27

## 1. Custom Animated Algorithmic Graph (`src/components/home/algorithm-graph-canvas.tsx`)

- **Technology:** Native HTML5 `<canvas>` (`requestAnimationFrame`) — **zero Three.js or WebGL dependency**.
- **Elements:** Subtle 44px mathematical grid, connected graph nodes (`30` desktop / `16` mobile), thin Signal Blue edges, softly pulsing nodes, traveling edge particles, and periodic BFS-style highlighted traversal path in Electric Mint (`#B9EF78`).
- **Battery & Performance Safeguards:**
  - Pauses automatically on `document.hidden` (`visibilitychange`).
  - Pauses automatically when hero leaves viewport (`IntersectionObserver`, threshold `0.05`).
  - Reduced node/edge/particle density below `640px`.
  - Respects `prefers-reduced-motion: reduce` by rendering a **single static frame** with zero animation loop.
  - Lower mobile opacity (`opacity-40 sm:opacity-100`) preserves headline legibility.

## 2. Interactive & UI Transitions

- **Interactive BFS Lab** (`src/components/home/traversal-preview.tsx`): Smooth 300ms color/radius transitions as users step through graph nodes and observe queue updates.
- **Navigation active indicator** (`src/components/layout/app-header.tsx`): Smooth cubic-bezier slide/width transitions on desktop pill bar.
- **Section entrances, cards, dialogs, drawers, progress bars:** Restrained CSS animations (`150–300ms`), zero blocking delays, and global `@media (prefers-reduced-motion: reduce)` override inside `src/app/globals.css`.
- **No distracting animations** behind code editors, dense catalog tables, or study planner forms.
