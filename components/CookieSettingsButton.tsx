"use client";

/**
 * Permanent "Cookie settings" control for footers. Reopens Google's certified
 * CMP (Privacy & messaging / Funding Choices) so visitors in regulated regions
 * (EEA/UK/CH, US states) can change or withdraw consent at any time without
 * clearing browser data. Outside those regions no consent message exists, so
 * the control is a no-op by design.
 */
type GoogleFc = {
  showRevocationMessage?: () => void;
  callbackQueue?: Array<() => void>;
};

export default function CookieSettingsButton({ className }: { className?: string }) {
  function openConsent() {
    const w = window as unknown as { googlefc?: GoogleFc };
    const fc = w.googlefc;
    if (!fc) return; // CMP not present (unregulated region) — nothing to manage
    if (typeof fc.showRevocationMessage === "function") {
      fc.showRevocationMessage();
    } else {
      fc.callbackQueue = fc.callbackQueue || [];
      fc.callbackQueue.push(() => w.googlefc?.showRevocationMessage?.());
    }
  }

  return (
    <button
      type="button"
      onClick={openConsent}
      className={className ?? "transition-colors hover:text-text"}
    >
      Cookie settings
    </button>
  );
}
