import SalaryExplorer from "@/components/SalaryExplorer";
import Sources from "@/components/Sources";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import SiteFooter from "@/components/SiteFooter";
import JsonLd from "@/components/JsonLd";

export default function Home() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-5 sm:py-8">
      <JsonLd />
      {/* top bar */}
      <div className="mb-5 flex items-center justify-between px-1">
        <span className="text-lg font-bold tracking-tight">
          SalaryMap<span className="text-accent">.ai</span>
        </span>
        <LanguageSwitcher />
      </div>

      <SalaryExplorer />

      <Sources />

      <SiteFooter />
    </main>
  );
}
