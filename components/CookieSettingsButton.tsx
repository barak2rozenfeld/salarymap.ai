"use client";

/**
 * Permanent "Cookie settings" control for footers. Dispatches a `cookie:open`
 * event that re-opens the consent banner, letting visitors change or withdraw
 * consent at any time without clearing browser data.
 */
export default function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("cookie:open"))}
      className={className ?? "transition-colors hover:text-text"}
    >
      Cookie settings
    </button>
  );
}
