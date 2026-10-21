"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./HeroBackground.module.css";

const faces = ["front", "back", "right", "left", "top", "bottom"] as const;

export default function HeroBackground() {
  const backgroundRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const background = backgroundRef.current;
    const hero = background?.parentElement;

    if (!background || !hero) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    let inView = true;

    const updatePlayback = () => {
      background.dataset.running = String(
        inView && !document.hidden && !reducedMotion.matches && !paused,
      );
      if (reducedMotion.matches || paused) resetPointer();
    };

    const drawPointer = () => {
      background.style.setProperty("--pointer-x", `${pointerX}deg`);
      background.style.setProperty("--pointer-y", `${pointerY}deg`);
      frame = 0;
    };

    const resetPointer = () => {
      window.cancelAnimationFrame(frame);
      pointerX = 0;
      pointerY = 0;
      drawPointer();
    };

    const movePointer = (event: PointerEvent) => {
      if (reducedMotion.matches || !finePointer.matches || paused) return;

      const bounds = hero.getBoundingClientRect();
      pointerX = ((event.clientY - bounds.top) / bounds.height - 0.5) * -8;
      pointerY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 10;

      if (!frame) frame = window.requestAnimationFrame(drawPointer);
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updatePlayback();
    });

    observer.observe(hero);
    updatePlayback();
    hero.addEventListener("pointermove", movePointer);
    hero.addEventListener("pointerleave", resetPointer);
    reducedMotion.addEventListener("change", updatePlayback);
    finePointer.addEventListener("change", resetPointer);
    document.addEventListener("visibilitychange", updatePlayback);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      hero.removeEventListener("pointermove", movePointer);
      hero.removeEventListener("pointerleave", resetPointer);
      reducedMotion.removeEventListener("change", updatePlayback);
      finePointer.removeEventListener("change", resetPointer);
      document.removeEventListener("visibilitychange", updatePlayback);
    };
  }, [paused]);

  return (
    <>
      <div ref={backgroundRef} className={styles.background} aria-hidden="true">
        <div className={styles.glow} />
        <div className={styles.perspective}>
          <div className={styles.scene}>
            <div className={`${styles.object} ${styles.blueSlide}`}>
              <div className={styles.solid}>
                {faces.map((face) => (
                  <span key={face} className={`${styles.face} ${styles[face]}`} />
                ))}
              </div>
            </div>
            <div className={`${styles.object} ${styles.cyanSlide}`}>
              <div className={styles.solid}>
                {faces.map((face) => (
                  <span key={face} className={`${styles.face} ${styles[face]}`} />
                ))}
              </div>
            </div>
            <div className={`${styles.object} ${styles.smallSlide}`}>
              <div className={styles.solid}>
                {faces.map((face) => (
                  <span key={face} className={`${styles.face} ${styles[face]}`} />
                ))}
              </div>
            </div>
            <div className={`${styles.object} ${styles.orbit}`}>
              <div className={styles.ring} />
            </div>
            <div className={`${styles.object} ${styles.smallOrbit}`}>
              <div className={styles.ring} />
            </div>
            <div className={`${styles.object} ${styles.sphere}`} />
            <div className={`${styles.object} ${styles.smallSphere}`} />
          </div>
        </div>
        <div className={styles.scrim} />
      </div>
      <button
        type="button"
        className={styles.motionToggle}
        onClick={() => setPaused((value) => !value)}
        aria-label={paused ? "Play background animation" : "Pause background animation"}
        title={paused ? "Play background animation" : "Pause background animation"}
      >
        {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
      </button>
    </>
  );
}
