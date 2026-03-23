import { useState } from "react";
import { Brain, Clock, ChevronDown, ChevronUp, RefreshCw, Loader2, Zap } from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";
import { api } from "@/lib/api";

// Simple markdown to HTML converter
const markdownToHtml = (md: string): string => {
  return md
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
    .replace(/^# (.*$)/gm, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^- (.*$)/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')
    .replace(/^(?!<[hul])/gm, (line) => line ? `<p>${line}` : '')
    .replace(/<p><h/g, '<h')
    .replace(/<p><ul/g, '<ul')
    .replace(/<p><li/g, '<li');
};

const DailyAIReport = () => {
  const [expanded, setExpanded] = useState(true);
  const { config } = useCompany();
  const [report, setReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const now = new Date();
  const reportDate = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  const generateReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getDailyReport();
      const summary = data.summary;
      const markdown = [
        "## Executive Summary",
        `- Active trucks: **${summary.active_trucks ?? 0}**`,
        `- Open job cards: **${summary.open_job_cards ?? 0}**`,
        `- Draft invoices: **${summary.draft_invoices ?? 0}**`,
        `- Loading orders today: **${summary.recent_loading_orders ?? 0}**`,
        "",
        "## Operational Notes",
        "- This local report is generated from the Laravel API.",
        "- Extend the backend AI endpoint when you are ready for richer summaries.",
      ].join("\n");
      setReport(markdown);
      setGeneratedAt(data.generated_at);
    } catch (e: any) {
      console.error("Failed to generate AI report:", e);
      setError(e.message || "Failed to generate report");
    } finally {
      setLoading(false);
    }
  };

  // Auto-generate on first expand
  const handleToggle = () => {
    const next = !expanded;
    setExpanded(next);
    if (next && !report && !loading) {
      generateReport();
    }
  };

  return (
    <div className="rounded-xl border-2 border-accent/30 bg-gradient-to-br from-accent/5 via-card to-primary/5 shadow-lg mb-5 overflow-hidden">
      {/* Header */}
      <button
        onClick={handleToggle}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-accent/5 transition"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-primary shadow-md">
            <Brain size={20} className="text-primary-foreground" />
          </div>
          <div className="text-left">
            <h2 className="font-display text-base font-bold text-foreground flex items-center gap-2">
              End-of-Day Intelligence Report
              <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[9px] font-bold text-accent">NEXY AI</span>
            </h2>
            <p className="text-xs text-muted-foreground">{reportDate} · {config.companyName || "Nexuz Ai"}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-accent" />
          {expanded ? <ChevronUp size={16} className="text-muted-foreground" /> : <ChevronDown size={16} className="text-muted-foreground" />}
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 space-y-4 animate-fade-in">
          {/* Refresh button */}
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-muted-foreground">
              {generatedAt ? `Generated ${new Date(generatedAt).toLocaleTimeString()}` : "AI-powered fleet intelligence"}
            </p>
            <button
              onClick={generateReport}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[10px] font-semibold text-muted-foreground hover:bg-muted transition disabled:opacity-50"
            >
              {loading ? <Loader2 size={10} className="animate-spin" /> : <RefreshCw size={10} />}
              {loading ? "Generating..." : "Regenerate"}
            </button>
          </div>

          {/* Loading state */}
          {loading && !report && (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 size={28} className="animate-spin text-accent" />
              <p className="text-sm text-muted-foreground">Nexy AI is analyzing your fleet data...</p>
              <p className="text-[10px] text-muted-foreground">This may take a few seconds</p>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-center">
              <p className="text-sm text-destructive font-medium">{error}</p>
              <button onClick={generateReport} className="mt-2 text-xs text-destructive underline">Try again</button>
            </div>
          )}

          {/* Report content */}
          {report && (
            <div
              className="prose prose-sm prose-invert max-w-none [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-foreground [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-foreground [&_p]:text-xs [&_p]:text-muted-foreground [&_p]:leading-relaxed [&_ul]:text-xs [&_ul]:text-muted-foreground [&_li]:text-xs [&_li]:text-muted-foreground [&_strong]:text-foreground [&_em]:text-accent"
              dangerouslySetInnerHTML={{ __html: markdownToHtml(report) }}
            />
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-border">
            <div className="flex items-center gap-2">
              <Zap size={12} className="text-accent" />
              <span className="text-[10px] text-muted-foreground">Powered by Nexy AI · Gemini Intelligence</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyAIReport;
