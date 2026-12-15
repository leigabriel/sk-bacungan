"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function PageMotion() {
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    // Only content further down the page animates. Anything already in view
    // appears at once, so switching pages never fades.
    const below = (element: HTMLElement) =>
      element.getBoundingClientRect().top > window.innerHeight;

    gsap.utils
      .toArray<HTMLElement>("[data-reveal]")
      .filter(below)
      .forEach((element) => {
      gsap.from(element, {
        y: 28,
        autoAlpha: 0,
        duration: 0.9,
        ease: "power3.out",
        clearProps: "transform,opacity,visibility",
        scrollTrigger: {
          trigger: element,
          start: "top 88%",
          once: true,
        },
      });
    });

    gsap.utils
      .toArray<HTMLElement>("[data-reveal-group]")
      .filter(below)
      .forEach((group) => {
      gsap.from(group.children, {
        y: 24,
        autoAlpha: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.07,
        clearProps: "transform,opacity,visibility",
        scrollTrigger: {
          trigger: group,
          start: "top 85%",
          once: true,
        },
      });
    });
  });

  return null;
}
