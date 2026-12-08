// Placeholder ad unit. Real AdSense goes here later (see docs/02-business-model.md).
// Reserves a fixed height so there is ZERO layout shift (good for Core Web Vitals).
export default function AdSlot({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex h-[72px] w-full items-center justify-center rounded-xl border border-dashed border-border/80 bg-surface/40 ${className}`}
      aria-hidden="true"
    >
      <span className="text-[11px] font-medium tracking-[0.3em] text-text-muted/70">
        ADVERTISEMENT
      </span>
    </div>
  );
}
