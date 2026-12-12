export type Locale = "de" | "en";

export type FinishId = "ash_oak" | "obsidian_steel" | "smoked_walnut" | "nordic_birch";

export type CameraPreset = "iso" | "front" | "top";

export type Cents = number & { readonly __brand: "Cents" };

export interface FinishMaterial {
  readonly id: FinishId;
  readonly labelDe: string;
  readonly labelEn: string;
  readonly hexTop: string;
  readonly hexFrame: string;
  readonly swatchGradient: string;
  readonly surchargeCents: Cents;
  readonly densityKgPerSqm: number;
}

export interface DeskConfiguration {
  readonly widthCm: number;
  readonly depthCm: number;
  readonly heightCm: number;
  readonly finish: FinishId;
  readonly acousticPanel: boolean;
  readonly monitorArm: boolean;
  readonly cableTray: boolean;
}

export interface BomLineItem {
  readonly sku: string;
  readonly labelDe: string;
  readonly labelEn: string;
  readonly qty: number;
  readonly unitWeightKg: number;
  readonly totalCents: Cents;
}

export interface BomSummary {
  readonly lines: readonly BomLineItem[];
  readonly netCents: Cents;
  readonly vatCents: Cents;
  readonly grossCents: Cents;
  readonly totalWeightKg: number;
  readonly productionLeadDays: number;
}
