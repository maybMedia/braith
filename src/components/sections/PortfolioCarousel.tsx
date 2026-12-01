"use client";

import { useEffect, useRef } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { projects } from "@/data/projects";
import styles from "./PortfolioCarousel.module.css";

const SCROLL_SPEED = 36;
const IDLE_DELAY = 3000;

export default function PortfolioCarousel() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const originalGroupRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(false);
  const idleUntilRef = useRef(0);
  const dragRef = useRef<{ id: number; x: number; scrollLeft: number } | null>(null);

  function pauseForInteraction() {
    idleUntilRef.current = performance.now() + IDLE_DELAY;
  }

  useEffect(() => {
    const viewport = viewportRef.current;
    const originalGroup = originalGroupRef.current;
    if (!viewport || !originalGroup) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let loopWidth = originalGroup.offsetLeft;
    let position = loopWidth;
    let previousTime = 0;
    let frame = 0;
    let isVisible = false;

    // Start in the middle copy so visitors can scroll in either direction.
    viewport.scrollLeft = position;

    const resizeObserver = new ResizeObserver(() => {
      loopWidth = originalGroup.offsetLeft;
      position = viewport.scrollLeft;
    });
    resizeObserver.observe(originalGroup);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      previousTime = 0;
    });
    intersectionObserver.observe(viewport);

    function animate(time: number) {
      if (!viewport) return;
      const elapsed = previousTime ? Math.min(time - previousTime, 64) : 0;
      previousTime = time;

      const isInteracting =
        hoveredRef.current ||
        dragRef.current !== null ||
        viewport.contains(document.activeElement) ||
        time < idleUntilRef.current;

      if (
        isVisible &&
        !document.hidden &&
        !reducedMotion.matches &&
        !isInteracting &&
        loopWidth > viewport.clientWidth
      ) {
        position += (SCROLL_SPEED * elapsed) / 1000;
        // The adjacent copies make wrapping visually seamless.
        position = ((position % loopWidth) + loopWidth) % loopWidth + loopWidth;
        viewport.scrollLeft = position;
      } else {
        position = viewport.scrollLeft;
      }

      frame = requestAnimationFrame(animate);
    }

    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  function moveByCard(direction: number) {
    const viewport = viewportRef.current;
    const group = originalGroupRef.current;
    if (!viewport || !group) return;

    pauseForInteraction();
    const loopWidth = group.offsetLeft;
    // Recenter before a manual step if a visitor has reached either end.
    if (loopWidth > viewport.clientWidth) {
      viewport.scrollLeft = ((viewport.scrollLeft % loopWidth) + loopWidth) % loopWidth + loopWidth;
    }
    const card = group.firstElementChild as HTMLElement | null;
    viewport.scrollBy({
      left: direction * ((card?.offsetWidth ?? 352) + 24),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    pauseForInteraction();
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      moveByCard(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    pauseForInteraction();
    if (
      event.pointerType !== "mouse" ||
      event.button !== 0 ||
      (event.target as HTMLElement).closest("a, button")
    ) return;

    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      scrollLeft: event.currentTarget.scrollLeft,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function stopDragging(event: PointerEvent<HTMLDivElement>) {
    dragRef.current = null;
    pauseForInteraction();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  return (
    <div className="mt-10">
      <div className={styles.frame}>
        <div
          ref={viewportRef}
          role="region"
          aria-roledescription="carousel"
          aria-labelledby="recent-projects-heading"
          aria-describedby="portfolio-scroll-hint"
          tabIndex={0}
          className={`${styles.viewport} cursor-grab overflow-x-auto overscroll-x-contain rounded-2xl [overflow-anchor:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 active:cursor-grabbing`}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") hoveredRef.current = true;
          }}
          onPointerLeave={() => {
            hoveredRef.current = false;
            pauseForInteraction();
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={(event) => {
            const drag = dragRef.current;
            if (!drag || drag.id !== event.pointerId) return;
            event.currentTarget.scrollLeft = drag.scrollLeft - (event.clientX - drag.x);
            pauseForInteraction();
          }}
          onPointerUp={stopDragging}
          onPointerCancel={stopDragging}
          onLostPointerCapture={() => { dragRef.current = null; }}
          onWheel={pauseForInteraction}
          onTouchMove={pauseForInteraction}
          onKeyDown={handleKeyDown}
          onBlur={pauseForInteraction}
        >
          <div className="relative flex w-max items-stretch gap-6 py-4">
            {[0, 1, 2].map((copy) => (
              <div
                key={copy}
                ref={copy === 1 ? originalGroupRef : undefined}
                aria-hidden={copy !== 1 ? true : undefined}
                className="flex shrink-0 items-stretch gap-6"
              >
                {projects.map((project) => (
                  <article
                    key={project.title}
                    className="group flex w-[min(82vw,22rem)] shrink-0 select-none flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40 dark:hover:shadow-slate-950/40"
                  >
                    <div className="relative h-52 w-full shrink-0 overflow-hidden">
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        draggable={false}
                        sizes="(min-width: 430px) 352px, 82vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                        {project.title}
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                        {project.description}
                      </p>
                      <div className="mt-auto pt-3">
                        <Link
                          href={project.link}
                          tabIndex={copy === 1 ? undefined : -1}
                          draggable={false}
                          className="inline-flex items-center rounded-sm text-sm font-medium text-blue-600 transition group-hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-blue-300 dark:group-hover:text-blue-200"
                        >
                          View project
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p id="portfolio-scroll-hint" className="text-sm text-slate-500 dark:text-slate-400">
          Drag or swipe to explore
        </p>
        <div className="flex items-center gap-2">
          {[-1, 1].map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={direction === -1 ? "Previous project" : "Next project"}
              onClick={() => moveByCard(direction)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-slate-300 text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:bg-slate-800"
            >
              {direction === -1 ? <ChevronLeft size={20} aria-hidden="true" /> : <ChevronRight size={20} aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
