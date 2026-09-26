import React from 'react';
import { Card } from '../components/ui/Card';
import { BrandLogo } from '../components/common/BrandLogo';
import { ShieldCheck, Code2, Cloud, Sparkles, GraduationCap, MapPin, User } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-6 sm:space-y-8 max-w-3xl mx-auto animate-in fade-in duration-200">
      {/* Brand Hero Banner */}
      <div className="text-center py-6 sm:py-8 space-y-4">
        <div className="flex justify-center">
          <BrandLogo size="xl" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-100 tracking-tight">
            NIVORA SPEND
          </h1>
          <p className="text-sm sm:text-base text-sky-400 font-medium mt-1">
            Personal Finance & Spending Intelligence
          </p>
        </div>
        <p className="text-xs sm:text-sm text-neutral-400 max-w-lg mx-auto leading-relaxed">
          A security-first, high-performance personal expense tracking application designed with deterministic mathematical insights and private Google Drive synchronization.
        </p>
      </div>

      {/* Developer Profile Card */}
      <Card variant="glass" padding="md" className="border-emerald-500/20 bg-neutral-900/70 space-y-4">
        <div className="flex items-center gap-2 text-emerald-400">
          <User className="w-4 h-4" />
          <span className="text-xs font-semibold uppercase tracking-wider">
            Designed & Developed by
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-neutral-950/80 border border-neutral-800 space-y-2.5">
          <h2 className="text-lg sm:text-xl font-bold text-neutral-100">
            Muhammad Talha
          </h2>
          <div className="space-y-1 text-xs sm:text-sm text-neutral-300">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Student of AI</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
              <span>BBSUTSD Tech University, Khairpur Mirs</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Technology Stack */}
      <Card variant="default" padding="md" className="space-y-4">
        <div className="flex items-center gap-2 text-neutral-300">
          <Code2 className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-semibold uppercase tracking-wider">
            Technology Stack
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
            <span className="font-semibold text-neutral-200 block">Frontend Framework</span>
            <span className="text-neutral-400 font-mono text-[11px] mt-0.5 block">React 19 & TypeScript</span>
          </div>
          <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
            <span className="font-semibold text-neutral-200 block">Build System</span>
            <span className="text-neutral-400 font-mono text-[11px] mt-0.5 block">Vite</span>
          </div>
          <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
            <span className="font-semibold text-neutral-200 block">Styling Architecture</span>
            <span className="text-neutral-400 font-mono text-[11px] mt-0.5 block">Tailwind CSS</span>
          </div>
          <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
            <span className="font-semibold text-neutral-200 block">Data Visualizations</span>
            <span className="text-neutral-400 font-mono text-[11px] mt-0.5 block">Recharts</span>
          </div>
          <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
            <span className="font-semibold text-neutral-200 block">User Identity</span>
            <span className="text-neutral-400 font-mono text-[11px] mt-0.5 block">Google Authentication</span>
          </div>
          <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
            <span className="font-semibold text-neutral-200 block">Cloud Synchronization</span>
            <span className="text-neutral-400 font-mono text-[11px] mt-0.5 block">Google Drive Sync</span>
          </div>
        </div>
      </Card>

      {/* Architecture & Guarantees */}
      <Card variant="subtle" padding="md" className="space-y-3">
        <div className="flex items-center gap-2 text-emerald-400">
          <ShieldCheck className="w-4 h-4" />
          <h3 className="text-xs font-semibold uppercase tracking-wider">
            Architecture & Privacy Principles
          </h3>
        </div>
        <div className="text-xs text-neutral-400 space-y-1.5 leading-relaxed">
          <p>• Zero third-party telemetry, tracking pixels, or advertisement scripts.</p>
          <p>• Google Drive integration operates under the strict <code className="text-emerald-400 font-mono text-[11px]">drive.file</code> least-privilege permission.</p>
          <p>• All calculations and smart narratives run 100% deterministically on your device.</p>
          <p>• Offline-first design with optimistic caching and resilient multi-device sync.</p>
        </div>
      </Card>

      {/* Official Footer */}
      <footer className="pt-4 pb-8 text-center text-xs text-neutral-500 border-t border-neutral-850">
        © 2026 SmartSpend · Built by Muhammad Talha
      </footer>
    </div>
  );
};
