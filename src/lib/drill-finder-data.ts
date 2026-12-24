export interface DrillMaterialOption {
  id: string;
  label: string;
  shortLabel: string;
  category: string;
  bitType: string;
  shankRec: string;
  percussionMode: "PROHIBIDA (SIN PERCUSIÓN)" | "OBLIGATORIA (CON PERCUSIÓN)" | "OPCIONAL / SIN PERCUSIÓN EN INICIO";
  rpmRange: string;
  coolingNote: string;
  warning: string;
  guideSlug: string;
  topBitQueryES: string;
  topBitQueryUS: string;
  topBitName: string;
}

export interface DrillToolOption {
  id: string;
  label: string;
  shortLabel: string;
  chuck: string;
  hasPercussion: boolean;
  isSds: boolean;
}

export interface DrillTaskOption {
  id: string;
  label: string;
  loadLabel: string;
  diameterMm: string;
  diameterInch: string;
  plugRec: string;
  screwRec: string;
}

export const DRILL_MATERIALS: DrillMaterialOption[] = [
  {
    id: "hormigon-armado",
    label: "Hormigón armado / Concreto estructural",
    shortLabel: "Hormigón / Concreto",
    category: "Obra y Mampostería",
    bitType: "Broca SDS-Plus de 4 filos en carburo de tungsteno (Widia 4-Cut)",
    shankRec: "SDS-Plus (o cilíndrica CYL-5 si solo tienes percutor convencional)",
    percussionMode: "OBLIGATORIA (CON PERCUSIÓN)",
    rpmRange: "700 – 1.100 RPM con impacto constante",
    coolingNote: "Extrae la broca cada 15–20 mm para evacuar polvo de hormigón y no recalentar la soldadura de carburo.",
    warning: "Un taladro sin percusión no entra en hormigón vibrado; si topas con varilla metálica, las puntas de 4 filos evitan bloqueos bruscos.",
    guideSlug: "mejores-brocas-hormigon-armado-sds-plus",
    topBitQueryES: "Bosch Expert SDS-Plus-7X broca hormigon",
    topBitQueryUS: "Bosch Bulldog Tough 4-cutter SDS-Plus masonry drill bit",
    topBitName: "Bosch Expert SDS-Plus-7X / Milwaukee MX4",
  },
  {
    id: "porcelanato",
    label: "Porcelanato / Gres porcelánico duro",
    shortLabel: "Porcelanato / Gres",
    category: "Cerámica y Baño",
    bitType: "Broca de carburo asimétrico para cerámica dura o corona diamantada en seco",
    shankRec: "Vástago hexagonal HEX-9 (antideslizante en portabrocas)",
    percussionMode: "PROHIBIDA (SIN PERCUSIÓN)",
    rpmRange: "400 – 650 RPM (carburo) · 1.500+ RPM en movimiento orbital (diamante)",
    coolingNote: "En brocas diamantadas refrigera con agua o cera refrigerante; con HEX-9 perfora en seco haciendo pausas cada 5 segundos.",
    warning: "Activar el modo percutor aunque sea 1 segundo fisura al instante el esmalte del porcelanato.",
    guideSlug: "mejores-brocas-porcelanato",
    topBitQueryES: "Bosch Expert HEX-9 HardCeramic brocas porcelanato",
    topBitQueryUS: "Bosch Expert HEX-9 HardCeramic tile drill bit set",
    topBitName: "Bosch Expert HEX-9 HardCeramic",
  },
  {
    id: "azulejo-ceramica",
    label: "Azulejo cerámico de baño o cocina",
    shortLabel: "Azulejo / Cerámica",
    category: "Cerámica y Baño",
    bitType: "Broca punta de lanza o carburo multimaterial (CYL-9 / HEX-9)",
    shankRec: "Cilíndrico o Hexagonal 1/4\" en portabrocas de 3 garras",
    percussionMode: "PROHIBIDA (SIN PERCUSIÓN)",
    rpmRange: "500 – 800 RPM sin presión excesiva",
    coolingNote: "Coloca cinta de carrocero en cruz sobre el esmalte para evitar que la punta resbale al iniciar el agujero.",
    warning: "Perfora el azulejo siempre SIN percusión; solo activa percusión suave si detrás hay hormigón macizo y ya atravesaste la cerámica.",
    guideSlug: "como-perforar-azulejos-bano-sin-romper",
    topBitQueryES: "Bosch Expert CYL-9 MultiConstruction juego brocas",
    topBitQueryUS: "Bosch MultiConstruction carbide drill bit set",
    topBitName: "Bosch Expert CYL-9 MultiConstruction",
  },
  {
    id: "ladrillo-hueco",
    label: "Ladrillo hueco / Tabique cerámico",
    shortLabel: "Ladrillo hueco",
    category: "Obra y Mampostería",
    bitType: "Broca multimaterial afilada (CYL-9) o Widia estándar sin percutor",
    shankRec: "Vástago cilíndrico estándar",
    percussionMode: "OPCIONAL / SIN PERCUSIÓN EN INICIO",
    rpmRange: "600 – 900 RPM en rotación pura",
    coolingNote: "Perforar sin percusión evita romper las paredes internas del ladrillo hueco y consigue que el taco agarre con el doble de fuerza.",
    warning: "Si usas percusión fuerte en tabique hueco, el agujero se ensancha por dentro y el taco girará loco al apretar el tornillo.",
    guideSlug: "como-taladrar-ladrillo-hueco-sin-reventar",
    topBitQueryES: "Bosch CYL-9 MultiConstruction + Fischer DuoPower",
    topBitQueryUS: "Bosch multipurpose masonry bit + Fischer DuoPower wall plugs",
    topBitName: "Bosch CYL-9 MultiConstruction + Fischer DuoPower",
  },
  {
    id: "pladur-drywall",
    label: "Pladur / Tablaroca / Drywall (Yeso laminado)",
    shortLabel: "Pladur / Drywall",
    category: "Pared Ligera",
    bitType: "Broca de madera, metal HSS o punta autoperforante de taco de pladur",
    shankRec: "Cilíndrico o Hexagonal 1/4\"",
    percussionMode: "PROHIBIDA (SIN PERCUSIÓN)",
    rpmRange: "800 – 1.200 RPM muy suave",
    coolingNote: "No hace falta refrigeración; controla el par del embrague para no hundir el papel del yeso.",
    warning: "Nunca uses tacos normales de plástico en pladur: exige taco bimaterial anudado (Fischer DuoPower), autoperforante (DuoBlade) o basculante (DuoTec / SnapToggle) para cargas.",
    guideSlug: "como-colgar-tv-muebles-pladur-tablaroca",
    topBitQueryES: "Fischer DuoTec 10 taco pladur cargas pesadas",
    topBitQueryUS: "Toggler SnapToggle heavy duty drywall anchor",
    topBitName: "Fischer DuoTec / Toggler SnapToggle",
  },
  {
    id: "acero-inoxidable",
    label: "Acero inoxidable (AISI 304 / 316)",
    shortLabel: "Acero Inoxidable",
    category: "Metalistería",
    bitType: "Broca HSS-Co al Cobalto 5% (M35) o 8% (M42) con punta Split Point 135°",
    shankRec: "Cilíndrico rectificado DIN 338",
    percussionMode: "PROHIBIDA (SIN PERCUSIÓN)",
    rpmRange: "300 – 600 RPM (velocidades muy bajas + avance firme)",
    coolingNote: "IMPRESCINDIBLE aceite de corte en cada pasada para evitar endurecimiento térmico del acero inoxidable.",
    warning: "Si corres a altas RPM o usas una broca HSS negra barata, destemplas el acero inoxidable en 3 segundos y se vuelve imposible de perforar.",
    guideSlug: "mejores-brocas-cobalto-acero-inoxidable",
    topBitQueryES: "Bosch Professional juego brocas HSS-Co cobalto metal",
    topBitQueryUS: "DeWalt cobalt drill bit set stainless steel",
    topBitName: "Bosch Pro HSS-Co / DeWalt HSS-Co Industrial",
  },
  {
    id: "metal-hierro",
    label: "Hierro, acero dulce, chapa y aluminio",
    shortLabel: "Metal / Hierro",
    category: "Metalistería",
    bitType: "Broca HSS-G rectificada, HSS-TiN titanio o broca escalonada (para chapa < 4 mm)",
    shankRec: "Cilíndrico o Hexagonal 1/4\" Impact Duty",
    percussionMode: "PROHIBIDA (SIN PERCUSIÓN)",
    rpmRange: "700 – 1.400 RPM (más lento cuanto mayor el diámetro)",
    coolingNote: "Aplica aceite de corte en hierro grueso; en aluminio usa alcohol isopropílico o lubricante ligero para que la viruta no se pegue.",
    warning: "Marca primero el punto con granete y realiza agujero guía de 3–4 mm antes de pasar a diámetros superiores a 8 mm.",
    guideSlug: "mejores-brocas-escalonadas-metal",
    topBitQueryES: "Milwaukee Shockwave Red Hex HSS-G TiN brocas metal",
    topBitQueryUS: "Milwaukee Shockwave Titanium Red Helix drill bit set",
    topBitName: "Milwaukee Shockwave HSS-G TiN / Bosch PointTeQ",
  },
  {
    id: "madera-maciza",
    label: "Madera maciza, pino, roble y vigas",
    shortLabel: "Madera Maciza",
    category: "Carpintería",
    bitType: "Broca de tres puntas (Brad-Point), broca de pala rápida o salomónica para vigas",
    shankRec: "Cilíndrico o Hexagonal 1/4\" (en pala y salomónicas)",
    percussionMode: "PROHIBIDA (SIN PERCUSIÓN)",
    rpmRange: "1.200 – 2.200 RPM (bajar a 600 RPM con brocas Forstner > 25 mm)",
    coolingNote: "Saca la broca periódicamente en maderas resinosas o profundas para limpiar la viruta y evitar quemar la madera.",
    warning: "Coloca un mártir (madera de sacrificio) detrás de la pieza para que el agujero salga 100% limpio sin astillarse.",
    guideSlug: "mejores-brocas-madera-carpinteria",
    topBitQueryES: "Bosch juego brocas madera 3 puntas y pala",
    topBitQueryUS: "Bosch Daredevil spade bit and brad point wood drill set",
    topBitName: "Bosch Brad-Point / Expert Self Cut Speed",
  },
  {
    id: "melamina-mdf",
    label: "Melamina, MDF y aglomerado laminado",
    shortLabel: "Melamina / MDF",
    category: "Carpintería",
    bitType: "Broca Brad-Point 3 puntas muy afilada o broca Forstner 35 mm (bisagras cazoleta)",
    shankRec: "Cilíndrico con tope de profundidad",
    percussionMode: "PROHIBIDA (SIN PERCUSIÓN)",
    rpmRange: "1.400 – 2.000 RPM con entrada suave",
    coolingNote: "Usa cinta de carrocero sobre el laminado y coloca un tablero sobrante debajo para evitar cualquier desconchado.",
    warning: "Nunca uses brocas de metal desgastadas en melamina: arrancan el canto del recubrimiento alrededor del agujero.",
    guideSlug: "como-perforar-melamina-madera-sin-astillar",
    topBitQueryES: "Wolfcraft broca Forstner 35 mm bisagras madera",
    topBitQueryUS: "CMT 35mm Forstner hinge boring bit",
    topBitName: "Wolfcraft / CMT Forstner 35 mm & Brad-Point",
  },
  {
    id: "vidrio-espejo",
    label: "Vidrio común, botellas y espejos (NO templado)",
    shortLabel: "Vidrio / Espejo",
    category: "Cerámica y Baño",
    bitType: "Broca punta de lanza de carburo o corona diamantada tubular para cristal",
    shankRec: "Cilíndrico / Hexagonal en taladro con control fino de velocidad",
    percussionMode: "PROHIBIDA (SIN PERCUSIÓN)",
    rpmRange: "250 – 450 RPM (velocidad ultrabaja constante)",
    coolingNote: "Refrigeración CONTINUA con agua o trementina creando un dique de plastilina alrededor del agujero.",
    warning: "El vidrio templado (mamparas de ducha, puertas de horno o lunas de coche) NO se puede taladrar: estalla en mil fragmentos al tocarlo.",
    guideSlug: "como-perforar-vidrio-espejos-sin-romper",
    topBitQueryES: "Alpen broca cristal vidrio punta lanza carburo",
    topBitQueryUS: "Bosch carbide glass and tile spear point drill bit set",
    topBitName: "Alpen Keramik & Glass / Bosch Punta de Lanza",
  },
];

export const DRILL_TOOLS: DrillToolOption[] = [
  {
    id: "taladro-percutor",
    label: "Taladro Percutor (18V/20V o con cable)",
    shortLabel: "Taladro Percutor",
    chuck: "Portabrocas 10–13 mm (cilíndrico y hexagonal)",
    hasPercussion: true,
    isSds: false,
  },
  {
    id: "rotomartillo-sds",
    label: "Rotomartillo / Martillo Perforador SDS-Plus",
    shortLabel: "Rotomartillo SDS-Plus",
    chuck: "Inserción rápida SDS-Plus (o adaptador portabrocas)",
    hasPercussion: true,
    isSds: true,
  },
  {
    id: "taladro-atornillador",
    label: "Taladro Atornillador SIN percusión (12V/18V)",
    shortLabel: "Atornillador sin percusión",
    chuck: "Portabrocas 10–13 mm (solo rotación pura)",
    hasPercussion: false,
    isSds: false,
  },
  {
    id: "atornillador-impacto",
    label: "Atornillador de Impacto (Inserción Hex 1/4\")",
    shortLabel: "Impacto Hex 1/4\"",
    chuck: "Hexagonal rápido 1/4\" (exige brocas Impact Duty Hex)",
    hasPercussion: false,
    isSds: false,
  },
];

export const DRILL_TASKS: DrillTaskOption[] = [
  {
    id: "carga-ligera",
    label: "Cuadro, estor, espejo pequeño o accesorio baño (< 10 kg)",
    loadLabel: "Carga ligera (< 10 kg)",
    diameterMm: "5 mm o 6 mm",
    diameterInch: "3/16\" o 1/4\"",
    plugRec: "Taco Fischer DuoPower 6×30 mm",
    screwRec: "Tornillo 4×40 mm o 4.5×45 mm",
  },
  {
    id: "carga-media",
    label: "Estantería, mueble alto de cocina o soporte TV (15 – 45 kg)",
    loadLabel: "Carga media (15 – 45 kg)",
    diameterMm: "8 mm",
    diameterInch: "5/16\"",
    plugRec: "Taco Fischer DuoPower 8×40 mm (o DuoTec 10 en pladur)",
    screwRec: "Tornillo tirafondo 5×60 mm o 6×60 mm",
  },
  {
    id: "carga-pesada",
    label: "Termo eléctrico, aire acondicionado split, toldo o barra dominadas (> 50 kg)",
    loadLabel: "Carga pesada (> 50 kg)",
    diameterMm: "10 mm o 12 mm",
    diameterInch: "3/8\" o 1/2\"",
    plugRec: "Taco metálico expansión, DuoPower 10×80 o Taco Químico FIS VL + tamiz",
    screwRec: "Varilla roscada M8/M10 o tirafondo cabeza hexagonal 8×80 mm",
  },
  {
    id: "agujero-grande",
    label: "Bisagra cazoleta 35 mm, caja eléctrica 68 mm o pasacables",
    loadLabel: "Gran diámetro (35 – 68 mm)",
    diameterMm: "35 mm (bisagra) · 60–68 mm (pasacables / cajas)",
    diameterInch: "1-3/8\" a 2-5/8\"",
    plugRec: "No requiere taco (perforación de paso o empotrado)",
    screwRec: "Forstner 35 mm en madera · Corona bimetálica/carburo 68 mm en pared/pladur",
  },
];

export function evaluateToolCompatibility(
  material: DrillMaterialOption,
  tool: DrillToolOption
): { status: "ok" | "caution" | "mismatch"; message: string } {
  if (material.id === "hormigon-armado") {
    if (tool.id === "rotomartillo-sds") {
      return {
        status: "ok",
        message: "Combinación ideal: el golpe electroneumático SDS-Plus atraviesa hormigón armado sin esfuerzo ni sobrecalentamiento.",
      };
    }
    if (tool.id === "taladro-percutor") {
      return {
        status: "caution",
        message: "Válido para agujeros puntuales de 5–8 mm con broca Bosch CYL-5; si el hormigón es muy duro o necesitas 10–12 mm, te conviene un rotomartillo SDS-Plus.",
      };
    }
    return {
      status: "mismatch",
      message: "Herramienta insuficiente para hormigón armado: necesitas al menos un taladro percutor o un rotomartillo SDS-Plus.",
    };
  }

  if (material.id === "porcelanato" || material.id === "vidrio-espejo" || material.id === "azulejo-ceramica") {
    if (tool.id === "rotomartillo-sds") {
      return {
        status: "caution",
        message: "Solo úsalo en modo ROTACIÓN PURA (sin martillo) con adaptador de portabrocas; es más cómodo y preciso un taladro atornillador ligero.",
      };
    }
    if (tool.id === "atornillador-impacto") {
      return {
        status: "mismatch",
        message: "Evita el atornillador de impacto en porcelanato, cerámica o vidrio: el golpe tangencial rompe el material. Usa un taladro normal en modo rotación.",
      };
    }
    return {
      status: "ok",
      message: "Herramienta óptima: asegúrate de colocar el selector en modo taladro SIN percusión y regular bajas RPM.",
    };
  }

  if (tool.id === "atornillador-impacto") {
    return {
      status: "caution",
      message: "Compatible solo si usas brocas con vástago hexagonal 1/4\" Impact Duty (ej. Milwaukee Shockwave o Bosch HEX-9). No uses brocas cilíndricas.",
    };
  }

  if (tool.id === "rotomartillo-sds" && (material.id === "madera-maciza" || material.id === "melamina-mdf" || material.id === "acero-inoxidable" || material.id === "metal-hierro")) {
    return {
      status: "caution",
      message: "Debes desactivar por completo el modo martillo y acoplar un portabrocas de 3 garras (o portabrocas intercambiable SDS-F como en Bosch GBH 2-26 F).",
    };
  }

  return {
    status: "ok",
    message: "Combinación totalmente compatible. Ajusta el selector de velocidad y respeta el modo de percusión indicado arriba.",
  };
}
