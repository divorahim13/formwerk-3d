"use client";

import { useMemo, useState } from "react";
import { BomSidebar } from "@/components/BomSidebar";
import { WorkstationCanvas } from "@/components/WorkstationCanvas";
import { FINISH_MATERIALS, buildBomCsv, calculateBom } from "@/domain/bomEngine";
import type { CameraPreset, DeskConfiguration, FinishId, Locale } from "@/domain/types";
import { FORMWERK_DICTIONARIES } from "@/i18n/dictionaries";
import { ArrowUpRight } from "lucide-react";

export default function FormWerkPage() {
  const [locale, setLocale] = useState<Locale>("de");
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("iso");
  const [exploded, setExploded] = useState<boolean>(false);
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [config, setConfig] = useState<DeskConfiguration>({
    widthCm: 180,
    depthCm: 80,
    heightCm: 76,
    finish: "ash_oak",
    acousticPanel: true,
    monitorArm: true,
    cableTray: true,
  });

  const dict = FORMWERK_DICTIONARIES[locale];
  const bom = useMemo(() => calculateBom(config), [config]);

  const downloadBlob = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Minimal Architectural Studio Top Bar */}
      <header className="sticky top-0 z-40 border-b bg-[var(--fw-surface-solid)]/85 backdrop-blur-xl px-4 sm:px-6 h-13 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 whitespace-nowrap">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--fw-ink)] font-mono-tech text-[11px] font-bold text-white">
            04
          </div>
          <span className="font-display text-sm font-bold tracking-tight text-[var(--fw-ink)]">
            {dict.brand.name}
          </span>
          <span className="hidden md:inline-block rounded-md border bg-[var(--fw-recessed)] px-2 py-0.5 font-mono-tech text-[10px] text-[var(--fw-muted)]">
            {dict.brand.badge}
          </span>
        </div>

        <p className="hidden xl:block font-mono-tech text-[11px] text-[var(--fw-muted)] truncate max-w-md">
          {locale === "de" ? (
            <>
              Industrielles Design, das man sofort{" "}
              <span className="font-serif-editorial italic text-sm text-[var(--fw-copper)]">
                begreift
              </span>
              .
            </>
          ) : (
            <>
              Modular Engineering you can{" "}
              <span className="font-serif-editorial italic text-sm text-[var(--fw-copper)]">
                inspect
              </span>
              .
            </>
          )}
        </p>

        <div className="flex items-center gap-2">
          <a
            href="https://www.devdivo.my.id"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1 rounded-full border bg-[var(--fw-recessed)] px-3 py-1 font-mono-tech text-[10px] font-semibold text-[var(--fw-muted)] hover:border-[var(--fw-ink)] hover:text-[var(--fw-ink)]"
          >
            <span>{dict.brand.portfolioBack}</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>

          <div className="flex rounded-full border bg-[var(--fw-recessed)] p-0.5 font-mono-tech text-[10px]">
            {(["de", "en"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                data-testid={`fw-lang-${lang}`}
                onClick={() => setLocale(lang)}
                className={`rounded-full px-2.5 py-0.5 uppercase cursor-pointer transition-colors ${
                  locale === lang
                    ? "bg-[var(--fw-ink)] font-bold text-white"
                    : "text-[var(--fw-muted)]"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Full-Bleed Spatial Showroom + Floating Studio HUD Wings */}
      <main className="relative flex-1 flex flex-col lg:block overflow-hidden">
        {/* Three.js Full-Screen Spatial Stage */}
        <div className="relative w-full h-[460px] lg:h-[calc(100vh-52px)] lg:min-h-[680px]">
          <WorkstationCanvas
            dict={dict}
            locale={locale}
            config={config}
            cameraPreset={cameraPreset}
            onChangeCamera={setCameraPreset}
            exploded={exploded}
            onToggleExploded={() => setExploded((v) => !v)}
            wireframe={wireframe}
            onToggleWireframe={() => setWireframe((v) => !v)}
          />
        </div>

        {/* Left Floating Studio Control Wing */}
        <div className="p-3 lg:p-0 lg:absolute lg:left-5 lg:top-5 lg:bottom-5 lg:w-[295px] z-20 pointer-events-auto">
          <aside className="fw-hud-panel flex flex-col overflow-hidden h-full">
            <div className="border-b px-4 py-3 flex items-center justify-between bg-white/55">
              <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--fw-ink)]">
                {dict.controls.dimensionsTitle}
              </span>
              <span className="font-mono-tech text-[10px] font-semibold text-[var(--fw-copper)]">
                THREE.JS CAD
              </span>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="border-b p-3.5 space-y-3">
                {(
                  [
                    ["widthCm", dict.controls.width, 120, 240, 10],
                    ["depthCm", dict.controls.depth, 60, 100, 5],
                    ["heightCm", dict.controls.height, 70, 115, 1],
                  ] as const
                ).map(([key, label, min, max, step]) => (
                  <div key={key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--fw-muted)]">{label}</span>
                      <span className="font-mono-tech font-bold text-[var(--fw-ink)]">
                        {config[key]} cm
                      </span>
                    </div>
                    <input
                      type="range"
                      data-testid={`slider-${key}`}
                      min={min}
                      max={max}
                      step={step}
                      value={config[key]}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                      }
                      className="w-full accent-[var(--fw-copper)] cursor-pointer"
                    />
                  </div>
                ))}
              </div>

              <div className="border-b p-3.5 space-y-2">
                <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[var(--fw-ink)]">
                  {dict.controls.finishTitle}
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {(Object.keys(FINISH_MATERIALS) as FinishId[]).map((fid) => {
                    const mat = FINISH_MATERIALS[fid];
                    const active = config.finish === fid;
                    return (
                      <button
                        key={fid}
                        type="button"
                        data-testid={`finish-${fid}`}
                        onClick={() => setConfig((prev) => ({ ...prev, finish: fid }))}
                        className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                          active
                            ? "border-[var(--fw-ink)] bg-white shadow-sm"
                            : "bg-white/60 hover:border-[var(--fw-border-strong)]"
                        }`}
                      >
                        <span
                          className="h-5 w-5 shrink-0 rounded-full border border-black/15"
                          style={{ background: mat.swatchGradient }}
                        />
                        <span className="text-xs font-semibold text-[var(--fw-ink)]">
                          {locale === "de" ? mat.labelDe : mat.labelEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3.5 space-y-2">
                <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[var(--fw-ink)]">
                  {dict.controls.modulesTitle}
                </div>
                {(
                  [
                    ["acousticPanel", dict.controls.acousticLabel],
                    ["monitorArm", dict.controls.monitorArmLabel],
                    ["cableTray", dict.controls.cableTrayLabel],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center justify-between rounded-xl border bg-white/65 px-3 py-2 text-xs font-medium cursor-pointer hover:bg-white"
                  >
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      data-testid={`module-${key}`}
                      checked={config[key]}
                      onChange={() => setConfig((prev) => ({ ...prev, [key]: !prev[key] }))}
                      className="accent-[var(--fw-copper)]"
                    />
                  </label>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Right Floating Perforated BOM Ticket Wing */}
        <div className="px-3 pb-4 lg:p-0 lg:absolute lg:right-5 lg:top-5 lg:bottom-5 lg:w-[305px] z-20 pointer-events-auto">
          <BomSidebar
            dict={dict}
            locale={locale}
            bom={bom}
            onExportCsv={() =>
              downloadBlob(buildBomCsv(bom, locale), `formwerk-bom-${config.widthCm}cm.csv`, "text/csv")
            }
            onExportJson={() =>
              downloadBlob(
                JSON.stringify({ config, bom }, null, 2),
                `formwerk-spec-${config.widthCm}cm.json`,
                "application/json",
              )
            }
          />
        </div>
      </main>
    </div>
  );
}
