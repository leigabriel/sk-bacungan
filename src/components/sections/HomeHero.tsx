"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { HeroEmblem } from "@/components/sections/HeroEmblem";
import { T } from "@/components/T";

// The intro runs once per page load, not on every return to Home.
let introPlayed = false;

/** Longest wait for the 3D model before the intro continues without it. */
const MODEL_TIMEOUT_MS = 3500;

export function HomeHero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const hero = ref.current;
      if (!hero || !contextSafe) return;

      const finish = () => {
        introPlayed = true;
        hero.dataset.heroState = "done";
      };

      if (
        introPlayed ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        finish();
        return;
      }

      const emblem = hero.querySelector<
        HTMLElement & { loaded?: boolean }
      >(".hero-emblem");
      if (!emblem) {
        finish();
        return;
      }

      let started = false;
      const play = contextSafe(() => {
        if (started) return;
        started = true;

        const clear = "transform,opacity,visibility";
        const reveal = {
          y: 0,
          autoAlpha: 1,
          duration: 0.8,
          stagger: 0.1,
          clearProps: "transform",
        };

        gsap
          .timeline({
            delay: 0.2,
            defaults: { ease: "power3.out" },
            onComplete: finish,
          })
          // Fade in above its place, then drop into the centre of the hero.
          .fromTo(
            emblem,
            { y: () => -window.innerHeight * 0.3, scale: 1.12, autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.9, ease: "power1.inOut" },
          )
          .to(
            emblem,
            {
              y: 0,
              scale: 1,
              duration: 1.15,
              ease: "back.out(1.15)",
              clearProps: clear,
            },
            "+=0.1",
          )
          .set(emblem, { autoAlpha: 1 })
          .fromTo(
            "[data-hero-item]",
            { y: 28, autoAlpha: 0 },
            reveal,
            "-=0.5",
          )
          .fromTo(
            document.querySelector(".site-header"),
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.6, clearProps: "opacity,visibility" },
            "<",
          );
      });

      const timeout = window.setTimeout(play, MODEL_TIMEOUT_MS);
      if (emblem.loaded) play();
      else emblem.addEventListener("load", play, { once: true });

      return () => {
        window.clearTimeout(timeout);
        emblem.removeEventListener("load", play);
      };
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      className="home-hero hero-gradient"
      data-hero-state="pending"
      aria-labelledby="hero-title"
    >
      <div className="hero-stack">
        <p className="hero-layer hero-layer-back" data-hero-item>
          Para sa
        </p>
        <HeroEmblem />
        <p className="hero-layer hero-layer-front" data-hero-item>
          Kabataan
        </p>
      </div>

      <h1 className="hero-title" id="hero-title" data-hero-item>
        <span>Sangguniang Kabataan</span> <span>Barangay Bacungan</span>
      </h1>
      <p className="hero-lede" data-hero-item>
        <T
          tl="Ang konseho ng kabataan ng Barangay Bacungan, Naujan, Oriental Mindoro. Nakikinig sa mga kabataan at isinasagawa ang kanilang mga ideya."
          en="The youth council of Barangay Bacungan, Naujan, Oriental Mindoro. Listening to young people and turning their ideas into action."
        />
      </p>
    </section>
  );
}
