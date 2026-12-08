import SalaryExplorer from "@/components/SalaryExplorer";
import Sources from "@/components/Sources";

export default function Home() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-5 sm:py-8">
      {/* top bar */}
      <div className="mb-5 flex items-center justify-between px-1">
        <button
          aria-label="Menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-text-muted transition-colors hover:text-text"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 7h16M4 12h10M4 17h16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <span className="text-lg font-bold tracking-tight">
          SalaryMap<span className="text-accent">.ai</span>
        </span>
      </div>

      <SalaryExplorer />

      <Sources />

      <footer className="mt-8 px-1 text-center text-xs text-text-muted">
        Illustrative data for demonstration · Real sources coming soon ·{" "}
        <span className="text-text-muted/70">Updated Dec 2026</span>
      </footer>
    </main>
  );
}
