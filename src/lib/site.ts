export const SITE_DOMAIN = "QueBrocaUso.com";
export const SITE_NAME = "Qué Broca Uso";
export const SITE_URL = "https://quebrocauso.com";
export const SITE_TAGLINE =
  "Buscador Interactivo de Brocas, Tacos, Taladros y Guías de Perforación Profesional";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const LAUNCH_DATE_ISO = "2026-12-23";
export const ITEMS_PER_HUB_PAGE = 24;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  publicName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  domain: SITE_DOMAIN,
  url: SITE_URL,
};

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  badge: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "brocas-hormigon-pared",
    name: "Hormigón, Concreto y Mampostería",
    shortName: "Hormigón y Pared",
    icon: "🧱",
    badge: "SDS-Plus · Widia · Multimaterial · Hormigón Armado",
    description:
      "Análisis de brocas SDS-Plus de 4 filos, brocas cilíndricas de widia y multimaterial Bosch Expert, DeWalt, Makita, Milwaukee y Alpen para perforar hormigón armado, ladrillo hueco y piedra sin atascos.",
    seoTitle: "Brocas para Hormigón, Concreto y Pared: Guías y Comparativas SDS-Plus",
    seoDescription:
      "Elige la broca exacta para hormigón armado, concreto, ladrillo hueco y piedra: comparativas SDS-Plus, CYL-9, MX4, Nemesis II y técnicas de perforación sin roturas.",
  },
  {
    id: "brocas-porcelanato-vidrio",
    name: "Porcelanato, Cerámica y Vidrio",
    shortName: "Porcelanato y Vidrio",
    icon: "💎",
    badge: "HEX-9 HardCeramic · Diamante Seco · Rubi · Alpen",
    description:
      "Brocas diamantadas y de carburo asimétrico para perforar gres porcelánico duro, azulejos de baño, mármol, vidrio y espejos sin percusión y sin rajar la pieza.",
    seoTitle: "Brocas para Porcelanato, Cerámica, Azulejo y Vidrio sin Romper",
    seoDescription:
      "Compara Bosch Expert HEX-9 HardCeramic, Rubi Drygres, Alpen CeraDia y Milwaukee Diamond Max, junto con tutoriales paso a paso para perforar porcelanato y cristal.",
  },
  {
    id: "brocas-metal-inoxidable",
    name: "Metal, Acero Inoxidable y Chapa",
    shortName: "Metal e Inoxidable",
    icon: "⚙️",
    badge: "HSS-Co Cobalto 5%/8% · HSS-G · Titanio · Escalonadas",
    description:
      "Guías técnicas y rankings de brocas HSS-Co al cobalto, HSS-G rectificadas, titanio Shockwave y brocas escalonadas cónicas para perforar acero inoxidable, hierro, aluminio y chapa fina sin quemar el filo.",
    seoTitle: "Brocas para Metal y Acero Inoxidable: HSS-Co Cobalto, Escalonadas y RPM",
    seoDescription:
      "Descubre qué broca HSS-Co, HSS-G o escalonada usar en acero inoxidable, hierro y aluminio: modelos Bosch, DeWalt, Milwaukee, Ruko e Izar más tablas de RPM y aceite de corte.",
  },
  {
    id: "brocas-madera-coronas",
    name: "Madera, Coronas y Maletines",
    shortName: "Madera y Coronas",
    icon: "🪵",
    badge: "Forstner 35 mm · Pala · Salomónicas · Coronas · Sets",
    description:
      "Brocas de tres puntas Brad-Point, Forstner para bisagras de cazoleta, brocas de pala rápida, coronas bimetálicas y maletines completos de Bosch X-Line, Makita, DeWalt y Wolfcraft.",
    seoTitle: "Brocas para Madera, Coronas Perforadoras y Maletines Completos",
    seoDescription:
      "Comparativas de brocas Forstner, pala, salomónicas, coronas bimetálicas 68 mm y maletines Bosch X-Line, Makita B-49373 y DeWalt ToughCase para carpintería y bricolaje.",
  },
  {
    id: "taladros-percutores",
    name: "Taladros Percutores y Atornilladores",
    shortName: "Taladros Percutores",
    icon: "🔩",
    badge: "Bosch GSB · DeWalt DCD · Makita DHP · Milwaukee M18",
    description:
      "Análisis a fondo, duelos directos y guías de compra de taladros percutores a batería 18V/20V, compactos 12V y taladros con cable de Bosch, DeWalt, Makita, Milwaukee, Einhell y Black+Decker.",
    seoTitle: "Taladros Percutores y Atornilladores: Comparativas 18V, 12V y Cable",
    seoDescription:
      "Compara Bosch GSB 18V-55, DeWalt DCD796, Makita DHP484, Milwaukee M18 FUEL y Einhell Brushless con análisis de par Nm, baterías y cuál elegir según tu proyecto.",
  },
  {
    id: "rotomartillos-impacto",
    name: "Rotomartillos SDS e Impacto",
    shortName: "Rotomartillos e Impacto",
    icon: "🔨",
    badge: "Bosch GBH · Makita HR/DHR · DeWalt DCH/DCF850",
    description:
      "Comparativas de rotomartillos electroneumáticos SDS-Plus (con cable y batería) y atornilladores de impacto compactos de alto par para obra exigente, reformas e instalaciones.",
    seoTitle: "Rotomartillos SDS-Plus y Atornilladores de Impacto: Análisis y Duelos",
    seoDescription:
      "Analizamos Bosch GBH 2-26 F, GBH 2-28 F, Makita HR2470, DeWalt DCH273, DCF850 Atomic y Milwaukee M18 FUEL con criterios reales de julios de impacto y versatilidad.",
  },
  {
    id: "tacos-fijaciones-pared",
    name: "Tacos, Anclajes y Equivalencias",
    shortName: "Tacos y Anclajes",
    icon: "📌",
    badge: "Fischer DuoPower · DuoTec · Taco Químico · Pladur",
    description:
      "Tablas exactas de equivalencia entre diámetro de broca, taco y tornillo, análisis de Fischer DuoPower, DuoTec, SnapToggle y guías para colgar TV, muebles, termos y aires acondicionados.",
    seoTitle: "Tacos de Pared, Anclajes y Tabla de Equivalencias Broca-Taco-Tornillo",
    seoDescription:
      "Aprende qué broca y taco usar según la pared (hormigón, ladrillo hueco, pladur/tablaroca) y compara Fischer DuoPower, DuoTec, SnapToggle y taco químico en Amazon.",
  },
  {
    id: "guias-detectores-accesorios",
    name: "Detectores, Soportes y Mantenimiento",
    shortName: "Detectores y Guías",
    icon: "📐",
    badge: "Bosch GMS 120 · Wolfcraft · Kreg Jig · Afiladores",
    description:
      "Detectores de cables y tuberías antes de taladrar, soportes verticales, guías de perforación a 90°, plantillas Pocket Hole Kreg, afiladores de brocas y rescate de brocas o tornillos rotos.",
    seoTitle: "Detectores de Pared, Guías de Perforación, Soportes y Mantenimiento",
    seoDescription:
      "Evita perforar tuberías o cables con Bosch Truvo y GMS 120, taladra recto a 90° con Wolfcraft y Kreg Jig, y domina el afilado y cuidado de tus brocas y baterías.",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
