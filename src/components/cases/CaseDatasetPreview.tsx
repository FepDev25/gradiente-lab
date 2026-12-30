import type { SampleColumn, SampleRow } from "@/data/cases/types";

interface CaseDatasetPreviewProps {
  columns: SampleColumn[];
  rows: SampleRow[];
  caption: string;
}

export function CaseDatasetPreview({
  columns,
  rows,
  caption,
}: CaseDatasetPreviewProps) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-subtle/60 px-4 py-2.5 text-xs">
        <span className="font-medium text-ink">
          Muestra de datos ({rows.length} registros)
        </span>
        <div className="flex flex-wrap items-center gap-3 text-ink-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full bg-data-a"
              aria-hidden="true"
            />
            Feature (entrada)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full bg-data-b"
              aria-hidden="true"
            />
            Target (salida)
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-canvas/70">
              {columns.map((col) => {
                const roleColor =
                  col.role === "feature"
                    ? "text-data-a"
                    : col.role === "target"
                      ? "text-data-b"
                      : "text-ink-muted";
                const alignClass =
                  col.align === "right" ? "text-right" : "text-left";
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-3 font-medium whitespace-nowrap ${alignClass}`}
                  >
                    <div className="text-ink">{col.label}</div>
                    <div className={`mt-0.5 text-xs font-normal ${roleColor}`}>
                      {col.role === "id"
                        ? "ID"
                        : col.role === "feature"
                          ? col.unit
                            ? `Feature · ${col.unit}`
                            : "Feature"
                          : col.unit
                            ? `Target · ${col.unit}`
                            : "Target"}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr
                key={idx}
                className="border-b border-line/70 last:border-b-0 transition-colors hover:bg-subtle/40"
              >
                {columns.map((col) => {
                  const value = row[col.key];
                  const isNumericLike = col.align === "right";
                  return (
                    <td
                      key={col.key}
                      className={`px-4 py-3 whitespace-nowrap ${
                        col.align === "right" ? "text-right" : "text-left"
                      } ${
                        col.role === "id"
                          ? "font-mono-tabular text-xs font-medium text-ink-muted"
                          : col.role === "target"
                            ? `font-semibold text-data-b ${isNumericLike ? "font-mono-tabular" : ""}`
                            : `text-ink ${isNumericLike ? "font-mono-tabular" : ""}`
                      }`}
                    >
                      {value ?? "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <figcaption className="border-t border-line bg-canvas/50 px-4 py-2.5 text-xs text-ink-muted">
        {caption}
      </figcaption>
    </figure>
  );
}
