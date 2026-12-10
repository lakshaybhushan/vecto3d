import { useSyncExternalStore } from "react";

function subscribeToResize(onStoreChange: () => void) {
  window.addEventListener("resize", onStoreChange);
  return () => window.removeEventListener("resize", onStoreChange);
}

const preferenceListeners = new Set<() => void>();

function subscribeToMobilePreference(onStoreChange: () => void) {
  preferenceListeners.add(onStoreChange);
  return () => preferenceListeners.delete(onStoreChange);
}

function readMobilePreference() {
  return localStorage.getItem("continueOnMobile") === "true";
}

function writeMobilePreference(continueOnMobile: boolean) {
  if (continueOnMobile) {
    localStorage.setItem("continueOnMobile", "true");
  } else {
    localStorage.removeItem("continueOnMobile");
  }
  preferenceListeners.forEach((listener) => listener());
}

export function useMobileDetection(breakpoint = 768) {
  const isMobile = useSyncExternalStore(
    subscribeToResize,
    () => window.innerWidth < breakpoint,
    () => false,
  );
  const continueOnMobile = useSyncExternalStore(
    subscribeToMobilePreference,
    readMobilePreference,
    () => false,
  );

  const handleContinueOnMobile = () => {
    writeMobilePreference(true);
  };

  const clearMobilePreference = () => {
    writeMobilePreference(false);
  };

  return {
    isMobile,
    continueOnMobile,
    handleContinueOnMobile,
    clearMobilePreference,
  };
}

function readUserAgent(match: (userAgent: string) => boolean) {
  return match(window.navigator.userAgent);
}

export function useSafariDetection() {
  return useSyncExternalStore(
    subscribeToNothing,
    () =>
      readUserAgent(
        (userAgent) =>
          /Safari/.test(userAgent) &&
          !/Chrome/.test(userAgent) &&
          !/Edge/.test(userAgent),
      ),
    () => false,
  );
}

export function useIOSDetection() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => readUserAgent((userAgent) => /iPad|iPhone|iPod/.test(userAgent)),
    () => false,
  );
}

type LegacyFullscreenDocument = Document & {
  webkitFullscreenEnabled?: boolean;
  mozFullScreenEnabled?: boolean;
  msFullscreenEnabled?: boolean;
};

export function useFullscreenSupport() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => {
      const doc = document as LegacyFullscreenDocument;
      return !!(
        doc.fullscreenEnabled ||
        doc.webkitFullscreenEnabled ||
        doc.mozFullScreenEnabled ||
        doc.msFullscreenEnabled
      );
    },
    () => false,
  );
}

function subscribeToNothing() {
  return () => {};
}
