import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Copy, Download, Plus, Printer } from "lucide-react";
import Button from "@/components/ui/Button";
import { formatDateTime, tripTitle } from "@/lib/format";
import { tripToMarkdown } from "@/lib/exportPlan";

export default function TripHeader({ trip }) {
  const [copied, setCopied] = useState(false);
  const calls = trip.result?.llm_calls;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(tripToMarkdown(trip));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the download button still works */
    }
  };

  const download = () => {
    const blob = new Blob([tripToMarkdown(trip)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tripTitle(trip.query, 40).replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "trip"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <header className="border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <Link
          to="/trips"
          className="no-print inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2 hover:text-brand"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          My trips
        </Link>

        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 lg:flex-1">
            <h1 className="max-w-2xl font-display text-3xl leading-tight font-bold text-ink sm:text-4xl">
              {tripTitle(trip.query, 110)}
            </h1>
            <p className="mt-3 text-sm text-ink-3">
              Planned {formatDateTime(trip.createdAt)}
              {typeof calls === "number" && ` by 4 agents using ${calls} model ${calls === 1 ? "call" : "calls"}`}
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">
            <Button variant="secondary" size="sm" onClick={copy}>
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              <span aria-live="polite">{copied ? "Copied" : "Copy plan"}</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={download}>
              <Download size={16} aria-hidden="true" />
              Download
            </Button>
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
              <Printer size={16} aria-hidden="true" />
              Print
            </Button>
            <Button as={Link} to="/" size="sm">
              <Plus size={16} aria-hidden="true" />
              New trip
            </Button>
          </div>
        </div>

        {trip.query.includes("\n") && (
          <details className="mt-5 max-w-3xl text-sm text-ink-2">
            <summary className="cursor-pointer font-semibold text-ink">Full request</summary>
            <p className="mt-2 whitespace-pre-line">{trip.query}</p>
          </details>
        )}
      </div>
    </header>
  );
}
