"use client";

import React, { useEffect, useRef } from "react";

interface GraphNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
}

interface Edge {
  a: number;
  b: number;
}

interface Particle {
  edgeIdx: number;
  t: number;
  speed: number;
  mint: boolean;
}

/**
 * Lightweight HTML5 Canvas algorithmic graph background for the Midnight hero.
 * Features: subtle math grid, pulsing graph nodes, thin edges, traveling particles,
 * and occasional highlighted BFS-style traversal path. Automatically pauses when
 * the tab is hidden, the hero leaves the viewport, or prefers-reduced-motion is set.
 */
export function AlgorithmGraphCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let isVisible = true;
    let isTabActive = !document.hidden;
    let width = 0;
    let height = 0;
    let nodes: GraphNode[] = [];
    let edges: Edge[] = [];
    let particles: Particle[] = [];
    let traversalPath: number[] = [];
    let traversalTimer = 0;

    const initGraph = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(300, rect.width);
      height = Math.max(260, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = width < 640;
      const nodeCount = isMobile ? 16 : 30;
      nodes = [];

      // Deterministic pseudo-random layout favoring the right/perimeter so headline stays crisp
      for (let i = 0; i < nodeCount; i++) {
        const angle = (i / nodeCount) * Math.PI * 2 + (i % 3) * 0.45;
        const seedX = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
        const seedY = ((Math.sin(i * 78.233) * 19341.1234) % 1 + 1) % 1;
        nodes.push({
          x: width * (0.08 + seedX * 0.86),
          y: height * (0.1 + seedY * 0.8),
          vx: Math.cos(angle) * (isMobile ? 0.06 : 0.1),
          vy: Math.sin(angle) * (isMobile ? 0.05 : 0.08),
          radius: i % 5 === 0 ? 3.4 : 2.3,
          phase: i * 0.7,
        });
      }

      edges = [];
      const maxDist = isMobile ? 125 : 175;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i]!.x - nodes[j]!.x;
          const dy = nodes[i]!.y - nodes[j]!.y;
          if (dx * dx + dy * dy < maxDist * maxDist) {
            edges.push({ a: i, b: j });
          }
        }
      }

      particles = edges.slice(0, isMobile ? 5 : 10).map((_, idx) => ({
        edgeIdx: (idx * 3) % Math.max(1, edges.length),
        t: (idx * 0.27) % 1,
        speed: 0.004 + (idx % 3) * 0.002,
        mint: idx % 3 === 0,
      }));

      pickTraversalPath();
    };

    const pickTraversalPath = () => {
      if (nodes.length < 4 || edges.length === 0) {
        traversalPath = [];
        return;
      }
      const start = Math.floor((traversalTimer * 7 + 3) % nodes.length);
      const path = [start];
      const visited = new Set([start]);
      for (let step = 0; step < 4; step++) {
        const cur = path[path.length - 1]!;
        const neighborEdges = edges.filter((e) => e.a === cur || e.b === cur);
        const candidates = neighborEdges
          .map((e) => (e.a === cur ? e.b : e.a))
          .filter((n) => !visited.has(n));
        if (candidates.length === 0) break;
        const next = candidates[0]!;
        visited.add(next);
        path.push(next);
      }
      traversalPath = path;
    };

    const drawFrame = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);

      // Subtle mathematical grid
      ctx.strokeStyle = "rgba(148, 163, 184, 0.075)";
      ctx.lineWidth = 1;
      const gridStep = 44;
      for (let x = 0; x < width; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Delicate blue & mint ambient pools (kept subtle on right side)
      const blueGlow = ctx.createRadialGradient(
        width * 0.78,
        height * 0.38,
        10,
        width * 0.78,
        height * 0.38,
        Math.max(width * 0.36, 200)
      );
      blueGlow.addColorStop(0, "rgba(82, 113, 232, 0.2)");
      blueGlow.addColorStop(1, "rgba(16, 24, 39, 0)");
      ctx.fillStyle = blueGlow;
      ctx.fillRect(0, 0, width, height);

      const mintGlow = ctx.createRadialGradient(
        width * 0.62,
        height * 0.78,
        8,
        width * 0.62,
        height * 0.78,
        Math.max(width * 0.26, 150)
      );
      mintGlow.addColorStop(0, "rgba(185, 239, 120, 0.12)");
      mintGlow.addColorStop(1, "rgba(16, 24, 39, 0)");
      ctx.fillStyle = mintGlow;
      ctx.fillRect(0, 0, width, height);

      // Update gentle node drift
      if (!prefersReduced) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 20 || n.x > width - 20) n.vx *= -1;
          if (n.y < 20 || n.y > height - 20) n.vy *= -1;
        }
      }

      // Draw thin edges
      for (const e of edges) {
        const na = nodes[e.a]!;
        const nb = nodes[e.b]!;
        ctx.strokeStyle = "rgba(82, 113, 232, 0.18)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(na.x, na.y);
        ctx.lineTo(nb.x, nb.y);
        ctx.stroke();
      }

      // Highlight active traversal path
      if (traversalPath.length > 1) {
        ctx.strokeStyle = "rgba(224, 173, 95, 0.52)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < traversalPath.length; i++) {
          const n = nodes[traversalPath[i]!]!;
          if (i === 0) ctx.moveTo(n.x, n.y);
          else ctx.lineTo(n.x, n.y);
        }
        ctx.stroke();
      }

      // Traveling edge particles
      if (!prefersReduced && edges.length > 0) {
        for (const p of particles) {
          p.t += p.speed;
          if (p.t >= 1) p.t = 0;
          const e = edges[p.edgeIdx]!;
          const na = nodes[e.a]!;
          const nb = nodes[e.b]!;
          const px = na.x + (nb.x - na.x) * p.t;
          const py = na.y + (nb.y - na.y) * p.t;
          ctx.fillStyle = p.mint ? "#e0ad5f" : "#56b89a";
          ctx.beginPath();
          ctx.arc(px, py, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Soft pulsing graph nodes
      const tSec = timeMs / 1000;
      const inPath = new Set(traversalPath);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]!;
        const pulse = prefersReduced ? 1 : 0.85 + 0.2 * Math.sin(tSec * 1.8 + n.phase);
        const r = n.radius * pulse;
        ctx.fillStyle = inPath.has(i) ? "#e0ad5f" : "rgba(86, 184, 154, 0.72)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (timeMs: number) => {
      if (!isVisible || !isTabActive) {
        rafId = 0;
        return;
      }
      traversalTimer += 0.016;
      if (traversalTimer > 4.5) {
        traversalTimer = 0;
        pickTraversalPath();
      }
      drawFrame(timeMs);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReduced) {
        drawFrame(0);
        return;
      }
      if (!rafId && isVisible && isTabActive) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    initGraph();
    startLoop();

    const handleResize = () => {
      initGraph();
      if (prefersReduced) drawFrame(0);
    };
    const handleVisibility = () => {
      isTabActive = !document.hidden;
      if (isTabActive) startLoop();
      else stopLoop();
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
          if (isVisible) startLoop();
          else stopLoop();
        },
        { threshold: 0.05 }
      );
      observer.observe(canvas);
    }

    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stopLoop();
      observer?.disconnect();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-40 sm:opacity-100"
    />
  );
}
