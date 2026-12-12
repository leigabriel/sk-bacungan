import type { HTMLAttributes } from "react";

type ModelViewerProps = HTMLAttributes<HTMLElement> & {
  class?: string;
  src?: string;
  alt?: string;
  "camera-controls"?: "";
  "disable-zoom"?: "";
  "touch-action"?: string;
  "camera-orbit"?: string;
  "min-camera-orbit"?: string;
  "max-camera-orbit"?: string;
  "interaction-prompt"?: string;
  "environment-image"?: string;
  exposure?: string;
};

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": ModelViewerProps;
    }
  }
}
