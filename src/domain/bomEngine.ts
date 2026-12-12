import { z } from "zod";
import type {
  BomLineItem,
  BomSummary,
  Cents,
  DeskConfiguration,
  FinishId,
  FinishMaterial,
  Locale,
} from "./types";

export const DeskConfigSchema = z.object({
  widthCm: z.number().min(120).max(240),
  depthCm: z.number().min(60).max(100),
  heightCm: z.number().min(70).max(115),
  finish: z.enum(["ash_oak", "obsidian_steel", "smoked_walnut", "nordic_birch"]),
  acousticPanel: z.boolean(),
  monitorArm: z.boolean(),
  cableTray: z.boolean(),
});

export function toCents(amount: number): Cents {
  return Math.round(amount) as Cents;
}

export function formatEur(cents: Cents, locale: Locale): string {
  return (cents / 100).toLocaleString(locale === "de" ? "de-DE" : "en-US", {
    style: "currency",
    currency: "EUR",
  });
}

export const FINISH_MATERIALS: Record<FinishId, FinishMaterial> = {
  ash_oak: {
    id: "ash_oak",
    labelDe: "Esche Natur · Gebürsteter Stahl",
    labelEn: "Natural Ash · Brushed Steel",
    hexTop: "#c8a97e",
    hexFrame: "#2b2c30",
    swatchGradient: "linear-gradient(135deg, #d7bc94 0%, #a98659 100%)",
    surchargeCents: toCents(0),
    densityKgPerSqm: 22.5,
  },
  obsidian_steel: {
    id: "obsidian_steel",
    labelDe: "Linoleum Obsidian · Schwarzstahl",
    labelEn: "Obsidian Linoleum · Matte Steel",
    hexTop: "#24262b",
    hexFrame: "#151619",
    swatchGradient: "linear-gradient(135deg, #32353d 0%, #141518 100%)",
    surchargeCents: toCents(11500),
    densityKgPerSqm: 24.0,
  },
  smoked_walnut: {
    id: "smoked_walnut",
    labelDe: "Räuchereiche · Bronze Eloxal",
    labelEn: "Smoked Walnut · Bronze Anodized",
    hexTop: "#6d4c37",
    hexFrame: "#6a4c32",
    swatchGradient: "linear-gradient(135deg, #876045 0%, #4b3222 100%)",
    surchargeCents: toCents(19000),
    densityKgPerSqm: 26.2,
  },
  nordic_birch: {
    id: "nordic_birch",
    labelDe: "Nordische Birke · Polar Alu",
    labelEn: "Nordic Birch · Polar Alloy",
    hexTop: "#e3d6c1",
    hexFrame: "#9ca3af",
    swatchGradient: "linear-gradient(135deg, #efe4d2 0%, #cdbda3 100%)",
    surchargeCents: toCents(6500),
    densityKgPerSqm: 20.8,
  },
};

export function calculateBom(rawConfig: DeskConfiguration): BomSummary {
  const cfg = DeskConfigSchema.parse(rawConfig);
  const finish = FINISH_MATERIALS[cfg.finish];
  const areaSqm = (cfg.widthCm * cfg.depthCm) / 10000;

  // Tabletop price scales cleanly by surface area + selected finish surcharge
  const boardCents = toCents(28900 + Math.round(areaSqm * 16500) + finish.surchargeCents);
  const boardWeight = Number((areaSqm * finish.densityKgPerSqm).toFixed(1));

  // Motorized / Precision steel T-frame scales with width & height range
  const frameCents = toCents(42000 + Math.round((cfg.widthCm - 120) * 140) + Math.round((cfg.heightCm - 70) * 180));
  const frameWeight = Number((18.5 + (cfg.widthCm - 120) * 0.04).toFixed(1));

  const lines: BomLineItem[] = [
    {
      sku: `FW-TOP-${cfg.widthCm}x${cfg.depthCm}`,
      labelDe: `Arbeitsplatte ${cfg.widthCm}×${cfg.depthCm} cm (${finish.labelDe.split("·")[0]?.trim() ?? ""})`,
      labelEn: `Desktop Slab ${cfg.widthCm}×${cfg.depthCm} cm (${finish.labelEn.split("·")[0]?.trim() ?? ""})`,
      qty: 1,
      unitWeightKg: boardWeight,
      totalCents: boardCents,
    },
    {
      sku: `FW-FRM-${cfg.heightCm}H`,
      labelDe: `Stahl-Traggestell (Höhe ${cfg.heightCm} cm)`,
      labelEn: `Precision Steel Frame (Height ${cfg.heightCm} cm)`,
      qty: 1,
      unitWeightKg: frameWeight,
      totalCents: frameCents,
    },
  ];

  if (cfg.acousticPanel) {
    lines.push({
      sku: `FW-AKU-${cfg.widthCm}`,
      labelDe: `Akustik-Filzwand B1 (${cfg.widthCm} cm)`,
      labelEn: `Acoustic Felt Backboard B1 (${cfg.widthCm} cm)`,
      qty: 1,
      unitWeightKg: Number((cfg.widthCm * 0.032).toFixed(1)),
      totalCents: toCents(14500 + Math.round((cfg.widthCm - 120) * 65)),
    });
  }

  if (cfg.monitorArm) {
    lines.push({
      sku: "FW-ARM-DUO",
      labelDe: "Dual-Monitor-Tragarm (Gasdruck)",
      labelEn: "Dual-Monitor Gas Arm Rail",
      qty: 1,
      unitWeightKg: 4.8,
      totalCents: toCents(18900),
    });
  }

  if (cfg.cableTray) {
    lines.push({
      sku: `FW-CAB-${cfg.widthCm}`,
      labelDe: "Alu-Kabelkanal Pro (Untertisch)",
      labelEn: "Aluminum Cable Management Tray Pro",
      qty: 1,
      unitWeightKg: 2.4,
      totalCents: toCents(7900),
    });
  }

  const netCents = toCents(lines.reduce((acc, item) => acc + item.totalCents, 0));
  const vatCents = toCents((netCents * 1900) / 10000);
  const grossCents = toCents(netCents + vatCents);
  const totalWeightKg = Number(lines.reduce((acc, item) => acc + item.unitWeightKg, 0).toFixed(1));
  const productionLeadDays =
    5 + (cfg.finish === "smoked_walnut" ? 3 : 0) + (cfg.acousticPanel ? 2 : 0);

  return {
    lines,
    netCents,
    vatCents,
    grossCents,
    totalWeightKg,
    productionLeadDays,
  };
}

export function buildBomCsv(bom: BomSummary, locale: Locale): string {
  const header = "SKU;Position;Menge;Gewicht_kg;Preis_Netto_EUR";
  const rows = bom.lines.map((line) => {
    const name = locale === "de" ? line.labelDe : line.labelEn;
    const price = (line.totalCents / 100).toFixed(2).replace(".", ",");
    const kg = line.unitWeightKg.toFixed(1).replace(".", ",");
    return `${line.sku};"${name}";${line.qty};${kg};${price}`;
  });
  return [header, ...rows].join("\n");
}
