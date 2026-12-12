import { describe, expect, it } from "vitest";
import { buildBomCsv, calculateBom } from "../bomEngine";
import type { DeskConfiguration } from "../types";

const BASE_CONFIG: DeskConfiguration = {
  widthCm: 180,
  depthCm: 80,
  heightCm: 75,
  finish: "ash_oak",
  acousticPanel: false,
  monitorArm: false,
  cableTray: false,
};

describe("FormWerk 3D BOM & Pricing Engine", () => {
  it("calculates tabletop, frame, 19% German MwSt and weight accurately in integer cents", () => {
    const bom = calculateBom(BASE_CONFIG);
    // 180x80 = 1.44 sqm -> board: 28900 + round(1.44 * 16500 = 23760) = 52660
    // frame: 42000 + (60*140=8400) + (5*180=900) = 51300
    // net = 103960 -> 19% VAT = 19752 -> gross = 123712
    expect(bom.lines).toHaveLength(2);
    expect(bom.netCents).toBe(103960);
    expect(bom.vatCents).toBe(19752);
    expect(bom.grossCents).toBe(123712);
    expect(bom.totalWeightKg).toBeGreaterThan(45);
  });

  it("scales BOM lines and lead time cleanly when modules and Smoked Walnut are enabled", () => {
    const premium = calculateBom({
      ...BASE_CONFIG,
      finish: "smoked_walnut",
      acousticPanel: true,
      monitorArm: true,
      cableTray: true,
    });
    expect(premium.lines).toHaveLength(5);
    expect(premium.productionLeadDays).toBe(10);
    expect(premium.grossCents).toBeGreaterThan(calculateBom(BASE_CONFIG).grossCents);
  });

  it("exports German semicolon-delimited CSV compatible with ERP/Excel", () => {
    const csv = buildBomCsv(calculateBom(BASE_CONFIG), "de");
    expect(csv).toContain("SKU;Position;Menge;Gewicht_kg;Preis_Netto_EUR");
    expect(csv).toContain("FW-TOP-180x80");
  });
});
