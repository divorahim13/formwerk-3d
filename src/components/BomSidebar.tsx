"use client";

import { formatEur } from "@/domain/bomEngine";
import type { BomSummary, Locale } from "@/domain/types";
import type { FormWerkDictionary } from "@/i18n/dictionaries";
import { Download, Package, Scale } from "lucide-react";

interface BomSidebarProps {
  readonly dict: FormWerkDictionary;
  readonly locale: Locale;
  readonly bom: BomSummary;
  readonly onExportCsv: () => void;
  readonly onExportJson: () => void;
}

export function BomSidebar({
  dict,
  locale,
  bom,
  onExportCsv,
  onExportJson,
}: BomSidebarProps) {
  return (
    <aside className="fw-hud-panel flex flex-col overflow-hidden h-full">
      <div className="border-b px-4 py-3 flex items-center justify-between bg-white/55">
        <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--fw-ink)]">
          {dict.bom.title}
        </span>
        <span className="rounded-full bg-[var(--fw-ink)] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-white">
          {bom.lines.length} POS
        </span>
      </div>

      {/* Perforated Engineering Spec Sheet Lines */}
      <div data-testid="bom-lines" className="flex-1 p-3.5 space-y-2 overflow-y-auto">
        {bom.lines.map((line) => (
          <div
            key={line.sku}
            className="rounded-xl border border-black/10 bg-white/75 px-3 py-2 space-y-0.5"
          >
            <div className="flex items-center justify-between gap-2 font-mono-tech text-[9px] text-[var(--fw-muted)]">
              <span>{line.sku}</span>
              <span>{line.unitWeightKg.toFixed(1)} kg</span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--fw-ink)] leading-snug">
                {locale === "de" ? line.labelDe : line.labelEn}
              </span>
              <span className="font-mono-tech text-xs font-bold text-[var(--fw-ink)] shrink-0">
                {formatEur(line.totalCents, locale)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Physical Weight & Lead Time */}
      <div className="border-t border-b px-3.5 py-2.5 grid grid-cols-2 gap-2 font-mono-tech bg-white/40">
        <div className="rounded-lg border bg-white/80 p-2">
          <div className="flex items-center gap-1 text-[9px] uppercase text-[var(--fw-muted)]">
            <Scale className="h-3 w-3" />
            {dict.bom.weightLabel}
          </div>
          <div className="mt-0.5 text-xs font-bold text-[var(--fw-ink)]">
            {bom.totalWeightKg.toFixed(1)} kg
          </div>
        </div>

        <div className="rounded-lg border bg-white/80 p-2">
          <div className="flex items-center gap-1 text-[9px] uppercase text-[var(--fw-muted)]">
            <Package className="h-3 w-3" />
            {dict.bom.leadTimeLabel}
          </div>
          <div className="mt-0.5 text-xs font-bold text-[var(--fw-emerald)]">
            {bom.productionLeadDays} {dict.bom.daysUnit}
          </div>
        </div>
      </div>

      {/* Integer-Cent Totals & Export Buttons */}
      <div className="p-3.5 space-y-2.5 bg-white/85">
        <div className="space-y-1 font-mono-tech text-[11px]">
          <div className="flex items-center justify-between text-[var(--fw-muted)]">
            <span>{dict.bom.netLabel}</span>
            <span>{formatEur(bom.netCents, locale)}</span>
          </div>
          <div className="flex items-center justify-between text-[var(--fw-muted)]">
            <span>{dict.bom.vatLabel}</span>
            <span>{formatEur(bom.vatCents, locale)}</span>
          </div>
          <div className="flex items-center justify-between border-t pt-2 text-base font-bold text-[var(--fw-copper)]">
            <span>{dict.bom.grossLabel}</span>
            <span data-testid="bom-gross-price">{formatEur(bom.grossCents, locale)}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="export-bom-csv"
            onClick={onExportCsv}
            className="flex items-center justify-center gap-1.5 rounded-full bg-[var(--fw-ink)] px-3 py-2 font-mono-tech text-[10px] font-bold text-white hover:bg-[var(--fw-copper)] cursor-pointer transition-colors"
          >
            <Download className="h-3 w-3" />
            <span>{dict.bom.exportCsv}</span>
          </button>

          <button
            type="button"
            data-testid="export-bom-json"
            onClick={onExportJson}
            className="flex items-center justify-center gap-1.5 rounded-full border bg-white px-3 py-2 font-mono-tech text-[10px] font-bold text-[var(--fw-ink)] hover:border-[var(--fw-ink)] cursor-pointer transition-colors"
          >
            <Download className="h-3 w-3" />
            <span>{dict.bom.exportJson}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
