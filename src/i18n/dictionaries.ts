import type { Locale } from "@/domain/types";

export interface FormWerkDictionary {
  readonly brand: {
    readonly name: string;
    readonly badge: string;
    readonly portfolioBack: string;
  };
  readonly hero: {
    readonly lead: string;
    readonly dragHint: string;
  };
  readonly controls: {
    readonly dimensionsTitle: string;
    readonly width: string;
    readonly depth: string;
    readonly height: string;
    readonly finishTitle: string;
    readonly modulesTitle: string;
    readonly acousticLabel: string;
    readonly monitorArmLabel: string;
    readonly cableTrayLabel: string;
    readonly cameraTitle: string;
    readonly camIso: string;
    readonly camFront: string;
    readonly camTop: string;
  };
  readonly bom: {
    readonly title: string;
    readonly exportCsv: string;
    readonly exportJson: string;
    readonly weightLabel: string;
    readonly leadTimeLabel: string;
    readonly daysUnit: string;
    readonly netLabel: string;
    readonly vatLabel: string;
    readonly grossLabel: string;
  };
}

export const FORMWERK_DICTIONARIES: Record<Locale, FormWerkDictionary> = {
  de: {
    brand: {
      name: "FormWerk 3D",
      badge: "WEBGL CAD // STÜCKLISTE",
      portfolioBack: "Portfolio · devdivo.my.id",
    },
    hero: {
      lead: "Parametrischer 3D-Arbeitsplatzkonfigurator mit Echtzeit-Materialwechsel, Integer-Cent-Kalkulation & direktem ERP-Stücklistenexport.",
      dragHint: "Ziehen zum Drehen · Echtzeit Three.js WebGL",
    },
    controls: {
      dimensionsTitle: "01 · Maße & Ergonomie (mm/cm)",
      width: "Breite",
      depth: "Tiefe",
      height: "Tischhöhe",
      finishTitle: "02 · Oberflächen & Material",
      modulesTitle: "03 · Modulare Anbauteile",
      acousticLabel: "Akustik-Filzwand B1",
      monitorArmLabel: "Dual-Monitor-Tragarm",
      cableTrayLabel: "Alu-Kabelkanal Pro",
      cameraTitle: "Kameraperspektive",
      camIso: "Isometrie",
      camFront: "Frontal",
      camTop: "Draufsicht",
    },
    bom: {
      title: "04 · Stückliste (BOM) & Preis",
      exportCsv: "Stückliste CSV",
      exportJson: "CAD JSON",
      weightLabel: "Gesamtgewicht",
      leadTimeLabel: "Lieferzeit",
      daysUnit: "Werktage",
      netLabel: "Zwischensumme Netto",
      vatLabel: "MwSt. 19%",
      grossLabel: "Gesamtpreis Brutto",
    },
  },
  en: {
    brand: {
      name: "FormWerk 3D",
      badge: "WEBGL CAD // BOM EXPORT",
      portfolioBack: "Portfolio · devdivo.my.id",
    },
    hero: {
      lead: "Parametric 3D industrial workstation configurator with live material swaps, integer-cent BOM pricing & instant ERP CSV/JSON export.",
      dragHint: "Drag to orbit · Real-Time Three.js WebGL",
    },
    controls: {
      dimensionsTitle: "01 · Dimensions & Ergonomics",
      width: "Width",
      depth: "Depth",
      height: "Desk Height",
      finishTitle: "02 · Surface & Frame Finishes",
      modulesTitle: "03 · Modular Add-ons",
      acousticLabel: "B1 Acoustic Felt Backboard",
      monitorArmLabel: "Dual-Monitor Gas Arm Rail",
      cableTrayLabel: "Aluminum Cable Tray Pro",
      cameraTitle: "Camera Angle",
      camIso: "Isometric",
      camFront: "Front",
      camTop: "Top Plan",
    },
    bom: {
      title: "04 · Bill of Materials (BOM)",
      exportCsv: "Export BOM CSV",
      exportJson: "CAD JSON",
      weightLabel: "Total Weight",
      leadTimeLabel: "Lead Time",
      daysUnit: "business days",
      netLabel: "Net Subtotal",
      vatLabel: "VAT 19%",
      grossLabel: "Gross Total",
    },
  },
};
