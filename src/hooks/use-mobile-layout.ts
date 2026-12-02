import { useSyncExternalStore } from "react";

const media = window.matchMedia("(width < 1024px)");

function subscribe(onChange: () => void) {
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export default function useMobileLayout() {
  return useSyncExternalStore(subscribe, () => media.matches);
}
