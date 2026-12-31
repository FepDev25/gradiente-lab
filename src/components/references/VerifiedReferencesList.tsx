"use client";

import Link from "next/link";
import { BookOpenCheck, ExternalLink } from "lucide-react";
import type { ResolvedCitation } from "@/data/references";

interface VerifiedReferencesListProps {
  citations: ResolvedCitation[];
  title?: string;
  compact?: boolean;
  onNavigate?: () => void;
}

export function VerifiedReferencesList({
  citations,
  title = "Referencias verificadas",
  compact = false,
  onNavigate,
}: VerifiedReferencesListProps) {
  if (citations.length === 0) return null;

  return (
    <div className={compact ? "space-y-2.5" : "space-y-3"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpenCheck
            className={`${compact ? "h-3.5 w-3.5" : "h-4 w-4"} shrink-0 text-data-a`}
            aria-hidden="true"
          />
          <h3
            className={
              compact
                ? "text-xs font-semibold uppercase tracking-wider text-ink-muted"
                : "text-sm font-semibold text-ink"
            }
          >
            {title}
          </h3>
        </div>

        <Link
          href="/referencias"
          onClick={onNavigate}
          className="text-xs font-medium text-data-a hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-a rounded-sm"
        >
          Bibliografía completa →
        </Link>
      </div>

      <ul className={compact ? "space-y-2" : "space-y-2.5"}>
        {citations.map((citation, index) => (
          <li
            key={`${citation.sourceId}-${citation.location}-${index}`}
            className={`rounded-xl border border-line bg-surface transition-colors hover:border-line-strong ${
              compact ? "p-3 space-y-1.5" : "p-3.5 space-y-1.5"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
              <div className="min-w-0">
                <Link
                  href={`/referencias#${citation.source.id}`}
                  onClick={onNavigate}
                  className={`font-medium text-ink hover:text-data-a hover:underline transition-colors ${
                    compact ? "text-xs" : "text-sm"
                  }`}
                >
                  {citation.source.title}
                </Link>
                <span className="ml-1.5 text-xs text-ink-muted">
                  · {citation.source.shortLabel}
                </span>
              </div>

              <span className="shrink-0 rounded-md border border-line bg-canvas px-2 py-0.5 font-mono-tabular text-[11px] text-ink-secondary">
                {citation.location}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-ink-secondary text-pretty">
              {citation.note}
            </p>

            {citation.url && (
              <a
                href={citation.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-data-a hover:underline"
              >
                <span>Abrir sección oficial</span>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
