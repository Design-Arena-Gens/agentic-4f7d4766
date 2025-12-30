import { AutomationPlaybooks } from "@/components/automation-playbooks";
import { ChannelInsights } from "@/components/channel-insights";
import { ContentPlanner } from "@/components/content-planner";
import { MetadataOrchestrator } from "@/components/metadata-orchestrator";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 pb-24">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6 py-16 text-slate-100">
        <header className="flex flex-col gap-4">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-slate-400">
            CreatorControl
          </p>
          <h1 className="text-4xl font-semibold sm:text-5xl">
            YouTube automation cockpit for modern creator teams
          </h1>
          <p className="max-w-3xl text-base text-slate-300 sm:text-lg">
            Sync live channel performance, turn ideas into production-ready episodes, and ship optimized uploads without the busywork.
          </p>
        </header>

        <main className="flex flex-col gap-10">
          <ChannelInsights />
          <ContentPlanner />
          <MetadataOrchestrator />
          <AutomationPlaybooks />
        </main>
      </div>
    </div>
  );
}
