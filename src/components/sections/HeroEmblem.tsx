"use client";

import { useEffect } from "react";

const EMBLEM_SRC = "/logo/sk-bacungan-emblem.glb";

export function HeroEmblem() {
  useEffect(() => {
    import("@google/model-viewer").catch((error) => {
      console.error("Model viewer failed to load", error);
    });
  }, []);

  return (
    <model-viewer
      class="hero-emblem"
      src={EMBLEM_SRC}
      alt="SK Barangay Bacungan emblem"
      camera-controls=""
      disable-zoom=""
      touch-action="pan-y"
      camera-orbit="0deg 90deg 82%"
      min-camera-orbit="-35deg 70deg 82%"
      max-camera-orbit="35deg 110deg 82%"
      interaction-prompt="none"
      environment-image="neutral"
      exposure="1.05"
    >
      {/* An empty slot hides the built-in loading bar. */}
      <span slot="progress-bar" />
    </model-viewer>
  );
}
