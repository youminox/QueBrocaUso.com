#!/usr/bin/env node
/**
 * Generates data/seo-plan.json for QueBrocaUso.com
 * - 300 unique articles: 160 transactional (68 single-product, 34 product-type, 26 vs-comparison, 18 top-ranking, 14 brand) + 140 informational
 * - 20 exact transactional articles with requiresImage: true (all Day-1 indexed)
 * - 60 Day-1 indexed (20% exact, 7-8 active per cluster across all 8 clusters)
 * - 240 Vault ISR (80% remaining) scheduled 2/day Round-Robin (1 TX + 1 INFO from different clusters) from 2026-12-24 to 2027-04-22
 * - Temporal interlinking safety: relatedClusterSlugs strictly obey releaseAt <= own releaseAt
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const LAUNCH_DATE = "2026-12-23";

// Exactly 20 hero visual briefs matching Section 3.3 of the Master Plan
const PHOTO_BRIEFS = {
  "mejores-brocas-porcelanato":
    "Close-up editorial layout of specialized carbide spear-tip and dry-diamond porcelain drill bits arranged neatly beside a large-format matte ceramic bathroom tile and cordless drill",
  "mejores-brocas-hormigon-armado-sds-plus":
    "Heavy-duty 4-cutter SDS-Plus tungsten carbide concrete drill bits lined up by diameter on a clean gray concrete slab beside a rotary hammer",
  "mejores-brocas-cobalto-acero-inoxidable":
    "Bronze-tinted cobalt HSS-Co metal twist drill bits arranged inside an open precision steel index case next to brushed stainless steel plate and cutting oil bottle",
  "mejores-maletines-brocas-puntas-completos":
    "Open organized multi-piece drill bit and driver bit hard plastic workshop case showing wood, metal, and masonry bits cleanly sorted on a solid beech workbench",
  "mejores-brocas-madera-carpinteria":
    "Precision brad-point 3-spur wood drill bits, flat spade bits, and polished steel Forstner bits neatly laid over clean natural oak boards with crisp wood shavings",
  "mejores-taladros-percutores-bateria-18v":
    "Two modern compact brushless 18V cordless hammer drills with lithium battery packs standing upright on a sunlit wooden DIY workbench",
  "mejores-rotomartillos-sds-plus":
    "Heavy-duty corded and cordless SDS-Plus rotary hammers with auxiliary side handles and depth rods arranged on a clean masonry jobsite floor",
  "mejores-atornilladores-impacto":
    "Ultra-compact brushless 1/4-inch hex impact driver driving a long structural wood screw into a clean timber beam with spare impact bits beside it",
  "mejores-detectores-cables-tuberias-pared":
    "Digital wall stud, copper pipe, and live wire scanner held flat against a freshly painted plaster wall next to pencil markings and a spirit level",
  "bosch-expert-hex-9-hardceramic":
    "Hex-shank multi-edge hard ceramic drill bits resting beside a freshly drilled clean hole in a luxury slate-gray porcelain tile without any chipped edges",
  "bosch-expert-cyl-9-multiconstruction":
    "Precision diamond-ground carbide multipurpose drill bit set staged beside samples of red brick, soft concrete block, timber, and thin sheet steel",
  "bosch-professional-gsb-18v-55":
    "Compact professional blue-and-black brushless cordless hammer drill with all-metal keyless chuck and spare battery resting on an oak workshop table",
  "dewalt-dcd796-taladro-percutor-xr":
    "Rugged yellow-and-black compact brushless cordless hammer drill fitted with a masonry bit resting beside a tough modular tool case on a renovation bench",
  "bosch-professional-gbh-2-26-f":
    "Professional blue corded SDS-Plus rotary hammer with interchangeable keyless chuck and depth stop on a clean concrete renovation workspace",
  "makita-hr2470-martillo-ligero":
    "Teal-and-black corded SDS-Plus light rotary hammer with ergonomic rubberized handle beside a set of masonry chisel and drill bits on stone floor",
  "fischer-duopower-tacos-bimaterial":
    "Two-component red-and-gray nylon universal wall plugs of 6mm, 8mm, and 10mm sizes arranged neatly alongside matching steel wood screws and masonry bits",
  "mejores-coronas-perforadoras-bimetalicas-diamante":
    "Assorted bi-metal and carbide-tipped circular hole saws with pilot arbor drill bits arranged cleanly on a bright carpenter workbench",
  "mejores-brocas-escalonadas-metal":
    "Three golden titanium-coated conical step drill bits standing upright next to a cleanly stepped circular hole drilled through brushed aluminum sheet",
  "dewalt-dcd796-vs-makita-dhp484":
    "Side-by-side editorial comparison of a yellow-black brushless hammer drill and a teal-black brushless hammer drill facing each other on a clean birch workshop table",
  "bosch-gbh-2-26-f-vs-gbh-2-28-f":
    "Two heavy-duty corded SDS-Plus rotary hammers placed side by side on a clean renovation bench with SDS carbide concrete bits arrayed neatly in front",
};

// Format: [slug, cluster, subtype, title, primaryKeyword, amazonBrandsModels, day1Priority]
// Counts verified:
// top-ranking: 18 | single-product: 68 | product-type: 34 | vs-comparison: 26 | brand: 14 => 160 TX
const TX_SPECS = [
  // ================= TOP-RANKING (18) =================
  ["mejores-brocas-porcelanato", "brocas-porcelanato-vidrio", "top-ranking", "Mejores Brocas para Porcelanato y Gres Duro (Sin Romper)", "mejores brocas para porcelanato", ["Bosch Expert HEX-9 HardCeramic", "Rubi Drygres 4DRILL", "Alpen CeraDia", "Milwaukee Diamond Max", "Bosch Dry Speed M14"], true],
  ["mejores-brocas-hormigon-armado-sds-plus", "brocas-hormigon-pared", "top-ranking", "Mejores Brocas SDS-Plus para Hormigón Armado y Concreto", "mejores brocas sds plus hormigon armado", ["Bosch Expert SDS-Plus-7X", "Milwaukee MX4 4-Cut", "Makita Nemesis II", "DeWalt Extreme DT95xx", "Diablo Rebar Demon"], true],
  ["mejores-brocas-cobalto-acero-inoxidable", "brocas-metal-inoxidable", "top-ranking", "Mejores Brocas de Cobalto HSS-Co para Acero Inoxidable", "mejores brocas cobalto acero inoxidable", ["Bosch Pro HSS-Co 5%", "DeWalt HSS-Co Industrial DT4957", "Ruko HSS-Co5", "Izar HSS-Co5", "Alpen HSS-Cobalt Forte"], true],
  ["mejores-maletines-brocas-puntas-completos", "brocas-madera-coronas", "top-ranking", "Mejores Maletines de Brocas y Puntas Completos Calidad-Precio", "mejores maletines de brocas y puntas", ["Bosch X-Line Titanium 100 pzs", "Makita B-49373 75 pzs", "DeWalt ToughCase DT71569", "Bosch V-Line 83 pzs", "Black+Decker A7200-XJ"], true],
  ["mejores-brocas-madera-carpinteria", "brocas-madera-coronas", "top-ranking", "Mejores Brocas para Madera, Carpintería, Melamina y Vigas", "mejores brocas para madera", ["Bosch Brad-Point 3 Puntas", "Fisch Wave Cutter Forstner", "Irwin Speedbor Blue-Groove", "Bosch Expert Self Cut Speed", "Wolfcraft Forstner"], true],
  ["mejores-taladros-percutores-bateria-18v", "taladros-percutores", "top-ranking", "Mejores Taladros Percutores a Batería 18V/20V Calidad-Precio", "mejores taladros percutores bateria 18v", ["DeWalt DCD796", "Bosch Professional GSB 18V-55", "Makita DHP484", "Milwaukee M18 FUEL 2904-20", "Einhell TP-CD 18/50 Li-i BL"], true],
  ["mejores-rotomartillos-sds-plus", "rotomartillos-impacto", "top-ranking", "Mejores Rotomartillos y Martillos Perforadores SDS-Plus", "mejores rotomartillos sds plus", ["Bosch Professional GBH 2-26 F", "Bosch GBH 2-28 F", "Makita HR2470", "DeWalt D25133K", "Einhell TC-RH 900"], true],
  ["mejores-atornilladores-impacto", "rotomartillos-impacto", "top-ranking", "Mejores Atornilladores de Impacto Compactos 18V/20V", "mejores atornilladores de impacto", ["DeWalt DCF850 Atomic", "Makita DTD172", "Bosch GDX 18V-200 Freak", "Milwaukee M18 FID3", "Einhell TP-CI 18/250-C"], true],
  ["mejores-detectores-cables-tuberias-pared", "guias-detectores-accesorios", "top-ranking", "Mejores Detectores de Cables, Metales y Tuberías en Pared", "mejores detectores de cables y tuberias", ["Bosch GMS 120-27 Professional", "Bosch Truvo", "Bosch D-tect 120", "Zircon StudSensor HD55", "Franklin Sensors ProSensor M210"], true],
  ["mejores-brocas-multimaterial-pared-madera-metal", "brocas-hormigon-pared", "top-ranking", "Mejores Brocas Multimaterial: Un Solo Set para Todo", "mejores brocas multimaterial", ["Bosch Expert CYL-9 MultiConstruction", "Bosch Expert HEX-9 MultiConstruction", "Alpen Profi Multicut", "Milwaukee Multi-Material", "Diablo Multi-Purpose"], true],
  ["mejores-brocas-metal-hierro-hss", "brocas-metal-inoxidable", "top-ranking", "Mejores Brocas para Metal, Hierro y Aluminio (HSS-G y TiN)", "mejores brocas para metal hierro", ["Bosch PointTeQ HSS-G", "DeWalt Extreme 2 HSS-G", "Milwaukee Shockwave HSS-G TiN", "Makita D-46202 HSS-G", "Ruko HSS-G DIN 338"], true],
  ["mejores-taladros-con-cable-casa", "taladros-percutores", "top-ranking", "Mejores Taladros Percutores con Cable para Casa y Taller", "mejores taladros percutores con cable", ["Bosch Professional GSB 13 RE", "Bosch EasyImpact 600", "Makita HP1631K", "Black+Decker BEH710", "Bosch GSB 16 RE"], true],
  ["mejores-tacos-pared-cargas-pesadas", "tacos-fijaciones-pared", "top-ranking", "Mejores Tacos de Pared y Anclajes para Cargas Pesadas", "mejores tacos de pared cargas pesadas", ["Fischer DuoPower", "Fischer DuoTec 10", "Toggler SnapToggle", "Fischer Taco Químico FIS VL", "Fischer SX Plus"], true],
  ["mejores-guias-soportes-verticales-taladro", "guias-detectores-accesorios", "top-ranking", "Mejores Soportes Verticales y Guías para Taladrar a 90°", "mejores soportes verticales taladro", ["Wolfcraft Tecmobil 4522000", "Wolfcraft Accumobil 4685000", "Milescraft DrillMate", "Bosch PBD 40", "Wolfcraft Columna 5027000"], true],
  ["mejores-brocas-vidrio-espejos", "brocas-porcelanato-vidrio", "top-ranking", "Mejores Brocas para Vidrio, Botellas y Espejos sin Rajar", "mejores brocas para vidrio y espejos", ["Alpen Keramik & Glass", "Bosch CYL-9 Ceramic", "Dremel 662 Diamante", "Milwaukee Glass & Tile", "Rubi Easy Gres"], false],
  ["mejores-rotomartillos-bateria-18v", "rotomartillos-impacto", "top-ranking", "Mejores Rotomartillos a Batería 18V/20V Sin Cables", "mejores rotomartillos a bateria 18v", ["Bosch GBH 18V-26 F", "DeWalt DCH273", "Makita DHR243", "Milwaukee M18 FHX", "Einhell Herocco 18/20"], false],
  ["mejores-tacos-pladur-tablaroca", "tacos-fijaciones-pared", "top-ranking", "Mejores Tacos para Pladur y Tablaroca: Ligeros y Pesados", "mejores tacos para pladur tablaroca", ["Fischer DuoTec 10", "Toggler SnapToggle", "Fischer DuoBlade", "Fischer HM Metálico Paraguas", "Fischer DuoPower"], false],
  ["mejores-taladros-12v-compactos-bricolaje", "taladros-percutores", "top-ranking", "Mejores Taladros Compactos 12V para Muebles y Bricolaje", "mejores taladros compactos 12v", ["Bosch GSR 12V-15", "Bosch GSR 12V-35 FC FlexiClick", "Milwaukee M12 FUEL FPD2", "Makita DF333DSAE", "DeWalt DCD701 Xtreme 12V"], false],

  // ================= SINGLE-PRODUCT (68) =================
  // Hormigon & Pared (9)
  ["bosch-expert-cyl-9-multiconstruction", "brocas-hormigon-pared", "single-product", "Bosch Expert CYL-9 MultiConstruction: Análisis y Opiniones", "bosch expert cyl 9 multiconstruction", ["Bosch Expert CYL-9 MultiConstruction", "Alpen Profi Multicut", "Bosch CYL-5"], true],
  ["bosch-expert-sds-plus-7x", "brocas-hormigon-pared", "single-product", "Bosch Expert SDS-Plus-7X: Análisis para Hormigón Armado", "bosch expert sds plus 7x", ["Bosch Expert SDS-Plus-7X", "Milwaukee MX4", "Makita Nemesis II"], false],
  ["milwaukee-mx4-sds-plus", "brocas-hormigon-pared", "single-product", "Milwaukee MX4 SDS-Plus 4 Filos: Opiniones y Rendimiento", "milwaukee mx4 sds plus", ["Milwaukee MX4 4-Cut", "Bosch Expert SDS-Plus-7X", "DeWalt Extreme SDS-Plus"], false],
  ["makita-nemesis-2-sds-plus", "brocas-hormigon-pared", "single-product", "Makita Nemesis II SDS-Plus: Análisis Técnico y Durabilidad", "makita nemesis 2 sds plus", ["Makita Nemesis II", "Bosch SDS-Plus-7X", "Milwaukee MX4"], false],
  ["dewalt-extreme-sds-plus-dt9540", "brocas-hormigon-pared", "single-product", "DeWalt Extreme SDS-Plus: Análisis de Brocas para Hormigón", "dewalt extreme sds plus", ["DeWalt Extreme SDS-Plus DT9540", "Bosch SDS-Plus-5X", "Makita Nemesis II"], false],
  ["alpen-profi-multicut", "brocas-hormigon-pared", "single-product", "Alpen Profi Multicut: Análisis de la Broca Universal Austriaca", "alpen profi multicut", ["Alpen Profi Multicut", "Bosch CYL-9 MultiConstruction", "Bosch HEX-9"], false],
  ["bosch-cyl-5-blue-granite", "brocas-hormigon-pared", "single-product", "Bosch CYL-5 Blue Granite: Análisis para Taladro Percutor", "bosch cyl 5 blue granite", ["Bosch CYL-5 Blue Granite", "Bosch CYL-3", "DeWalt Extreme Masonry"], false],
  ["diablo-rebar-demon-sds-plus", "brocas-hormigon-pared", "single-product", "Diablo Rebar Demon SDS-Plus: Análisis Contra Varilla", "diablo rebar demon sds plus", ["Diablo Rebar Demon SDS-Plus", "Bosch Expert SDS-Plus-7X", "Milwaukee MX4"], false],
  ["bosch-expert-sds-max-8x", "brocas-hormigon-pared", "single-product", "Bosch Expert SDS-Max-8X: Análisis para Perforación Pesada", "bosch expert sds max 8x", ["Bosch Expert SDS-Max-8X", "DeWalt SDS-Max XLR", "Milwaukee MX4 SDS-Max"], false],

  // Porcelanato & Vidrio (8)
  ["bosch-expert-hex-9-hardceramic", "brocas-porcelanato-vidrio", "single-product", "Bosch Expert HEX-9 HardCeramic: Análisis en Porcelanato", "bosch expert hex 9 hardceramic", ["Bosch Expert HEX-9 HardCeramic", "Alpen CeraDia", "Rubi Drygres 4DRILL"], true],
  ["rubi-drygres-4drill", "brocas-porcelanato-vidrio", "single-product", "Rubi Drygres 4DRILL: Análisis de Brocas Diamante en Seco", "rubi drygres 4drill", ["Rubi Drygres 4DRILL", "Bosch HEX-9 HardCeramic", "Rubi Easy Gres"], false],
  ["rubi-easy-gres-kit-diamante", "brocas-porcelanato-vidrio", "single-product", "Kit Rubi Easy Gres con Guía Refrigerada: Opiniones y Uso", "rubi easy gres kit", ["Rubi Easy Gres Kit", "Rubi Drygres 4DRILL", "Bosch Dry Speed"], false],
  ["alpen-ceradia-porcelanico", "brocas-porcelanato-vidrio", "single-product", "Alpen CeraDia para Gres Porcelánico: Análisis Profesional", "alpen ceradia broca porcelanico", ["Alpen CeraDia", "Bosch HEX-9 HardCeramic", "Alpen Keramik"], false],
  ["bosch-diamond-dry-speed-m14", "brocas-porcelanato-vidrio", "single-product", "Bosch Dry Speed M14: Análisis de Coronas Diamante Amoladora", "bosch dry speed m14", ["Bosch Diamond Dry Speed M14", "Rubi Drygres Premium", "Milwaukee Diamond Max"], false],
  ["milwaukee-diamond-max-brocas", "brocas-porcelanato-vidrio", "single-product", "Milwaukee Diamond Max: Análisis para Cerámica y Piedra", "milwaukee diamond max brocas", ["Milwaukee Diamond Max", "Bosch HEX-9 HardCeramic", "Rubi Drygres"], false],
  ["alpen-keramik-glass-punta-lanza", "brocas-porcelanato-vidrio", "single-product", "Alpen Keramik & Glass: Análisis para Azulejo y Vidrio", "alpen keramik glass broca", ["Alpen Keramik & Glass", "Bosch CYL-9 Ceramic", "Irwin Tile & Glass"], false],
  ["bosch-cyl-9-ceramic", "brocas-porcelanato-vidrio", "single-product", "Bosch CYL-9 Ceramic: Análisis para Azulejos sin Percusión", "bosch cyl 9 ceramic", ["Bosch CYL-9 Ceramic", "Bosch Expert HEX-9 HardCeramic", "Alpen Keramik"], false],

  // Metal & Inoxidable (8)
  ["bosch-pro-hss-co-cobalto", "brocas-metal-inoxidable", "single-product", "Bosch Professional HSS-Co Cobalto 5%: Análisis en Inox", "bosch pro hss co cobalto", ["Bosch Pro HSS-Co 5% 19 pzs", "DeWalt DT4957 HSS-Co", "Ruko HSS-Co5"], false],
  ["dewalt-hss-co-industrial-dt4957", "brocas-metal-inoxidable", "single-product", "DeWalt HSS-Co Industrial DT4957: Análisis y Rendimiento", "dewalt hss co dt4957", ["DeWalt HSS-Co Industrial DT4957", "Bosch Pro HSS-Co", "Izar HSS-Co5"], false],
  ["milwaukee-shockwave-red-hex-hss-tin", "brocas-metal-inoxidable", "single-product", "Milwaukee Shockwave Red Hex HSS-G TiN: Análisis Impacto", "milwaukee shockwave red hex hss tin", ["Milwaukee Shockwave Red Hex HSS-G TiN", "DeWalt Extreme Titanium", "Bosch PointTeQ"], false],
  ["bosch-pointteq-hss-g-metal", "brocas-metal-inoxidable", "single-product", "Bosch PointTeQ HSS-G: Análisis de Brocas Rápidas para Metal", "bosch pointteq hss g", ["Bosch PointTeQ HSS-G", "DeWalt Extreme 2 HSS-G", "Makita HSS-G"], false],
  ["dewalt-extreme-2-hss-g-dt7926", "brocas-metal-inoxidable", "single-product", "DeWalt Extreme 2 HSS-G DT7926: Opiniones y Precisión", "dewalt extreme 2 hss g", ["DeWalt Extreme 2 HSS-G DT7926", "Bosch PointTeQ", "Ruko HSS-G"], false],
  ["ruko-hss-co5-din-338", "brocas-metal-inoxidable", "single-product", "Ruko HSS-Co5 DIN 338: Análisis de Brocas Alemanas Cobalto", "ruko hss co5 din 338", ["Ruko HSS-Co5 DIN 338", "Izar HSS-Co5", "Bosch Pro HSS-Co"], false],
  ["izar-hss-co5-1016-cobalto", "brocas-metal-inoxidable", "single-product", "Izar HSS-Co5 1016: Análisis de Brocas de Taller para Inox", "izar hss co5 1016", ["Izar HSS-Co5 1016", "Ruko HSS-Co5", "Alpen HSS-Cobalt"], false],
  ["alden-grabit-pro-extractor-tornillos", "brocas-metal-inoxidable", "single-product", "Alden Grabit Pro: Análisis del Extractor de Tornillos Rotos", "alden grabit pro extractor tornillos", ["Alden Grabit Pro", "Irwin Hanson EX-5", "Bosch Extractor Tornillos"], false],

  // Madera, Coronas & Maletines (9)
  ["bosch-x-line-titanium-maletin", "brocas-madera-coronas", "single-product", "Bosch X-Line Titanium (33, 50 y 100 pzs): Análisis Completo", "bosch x line titanium maletin", ["Bosch X-Line Titanium 100 pzs", "Bosch V-Line 83 pzs", "Makita B-49373"], false],
  ["makita-b-49373-set-75-piezas", "brocas-madera-coronas", "single-product", "Makita B-49373 (75 Piezas): Análisis del Maletín Mixto", "makita b 49373 75 piezas", ["Makita B-49373 75 pzs", "Bosch X-Line Titanium", "DeWalt DT71569"], false],
  ["dewalt-toughcase-dt71569", "brocas-madera-coronas", "single-product", "DeWalt ToughCase DT71569 (100 pzs): Opiniones y Calidad", "dewalt toughcase dt71569", ["DeWalt DT71569 ToughCase 100 pzs", "Bosch X-Line 100 pzs", "Makita B-49373"], false],
  ["bosch-v-line-83-91-piezas", "brocas-madera-coronas", "single-product", "Bosch V-Line (83 y 91 Piezas): Análisis y Diferencias X-Line", "bosch v line 83 91 piezas", ["Bosch V-Line 83 pzs", "Bosch X-Line Titanium", "Black+Decker A7200-XJ"], false],
  ["bosch-expert-self-cut-speed-pala", "brocas-madera-coronas", "single-product", "Bosch Expert Self Cut Speed: Análisis de Brocas de Pala", "bosch expert self cut speed", ["Bosch Expert Self Cut Speed", "Irwin Speedbor Blue-Groove", "DeWalt Extreme Flatwood"], false],
  ["irwin-speedbor-blue-groove", "brocas-madera-coronas", "single-product", "Irwin Speedbor Blue-Groove: Análisis de Brocas Planas Madera", "irwin speedbor blue groove", ["Irwin Speedbor Blue-Groove", "Bosch Expert Self Cut Speed", "DeWalt DT4593"], false],
  ["cmt-orange-tools-forstner", "brocas-madera-coronas", "single-product", "CMT Orange Tools Forstner: Análisis para Bisagras 35 mm", "cmt orange tools forstner", ["CMT Orange Tools Forstner", "Fisch Wave Cutter", "Wolfcraft Forstner"], false],
  ["bosch-expert-tough-material-coronas", "brocas-madera-coronas", "single-product", "Bosch Expert Tough Material: Análisis de Coronas Carburo", "bosch expert tough material coronas", ["Bosch Expert Tough Material Hole Saw", "Milwaukee Hole Dozer", "Wolfcraft 5985000"], false],
  ["black-decker-a7200-xj-109-piezas", "brocas-madera-coronas", "single-product", "Black+Decker A7200-XJ (109 pzs): Análisis Maletín Económico", "black decker a7200 xj 109 piezas", ["Black+Decker A7200-XJ 109 pzs", "Bosch X-Line 50 pzs", "Einhell KWB M-Case"], false],

  // Taladros Percutores (12)
  ["bosch-professional-gsb-18v-55", "taladros-percutores", "single-product", "Bosch Professional GSB 18V-55: Análisis, Par y Opiniones", "bosch professional gsb 18v 55", ["Bosch Professional GSB 18V-55", "DeWalt DCD796", "Makita DHP484"], true],
  ["dewalt-dcd796-taladro-percutor-xr", "taladros-percutores", "single-product", "DeWalt DCD796 18V/20V XR: Análisis del Superventas Brushless", "dewalt dcd796 analisis", ["DeWalt DCD796", "DeWalt DCD805", "Bosch GSB 18V-55"], true],
  ["makita-dhp484-taladro-percutor", "taladros-percutores", "single-product", "Makita DHP484 18V LXT: Análisis de Engranajes y Autonomía", "makita dhp484 analisis", ["Makita DHP484", "Makita DHP485", "DeWalt DCD796"], false],
  ["dewalt-dcd805-xr-brushless", "taladros-percutores", "single-product", "DeWalt DCD805 XR Brushless: Análisis del Sucesor del DCD796", "dewalt dcd805 analisis", ["DeWalt DCD805", "DeWalt DCD796", "Milwaukee M18 2904-20"], false],
  ["milwaukee-m18-fuel-2904-20-fpd3", "taladros-percutores", "single-product", "Milwaukee M18 FUEL FPD3 (2904-20): Análisis 158 Nm", "milwaukee m18 fuel 2904 20 fpd3", ["Milwaukee M18 FUEL FPD3 2904-20", "DeWalt DCD999", "Makita DHP486"], false],
  ["makita-dhp487-subcompacto", "taladros-percutores", "single-product", "Makita DHP487 18V LXT: Análisis del Percutor Ultracompacto", "makita dhp487 analisis", ["Makita DHP487", "Makita DHP484", "Bosch GSB 18V-55"], false],
  ["bosch-gsb-18v-90-c-kickback", "taladros-percutores", "single-product", "Bosch GSB 18V-90 C: Análisis con KickBack Control", "bosch gsb 18v 90 c", ["Bosch GSB 18V-90 C", "Bosch GSB 18V-55", "DeWalt DCD805"], false],
  ["bosch-gsr-12v-35-fc-flexiclick", "taladros-percutores", "single-product", "Bosch GSR 12V-35 FC FlexiClick: Análisis con 4 Cabezales", "bosch gsr 12v 35 fc flexiclick", ["Bosch GSR 12V-35 FC", "Bosch GSR 12V-15", "Milwaukee M12 Installation Driver"], false],
  ["bosch-gsb-13-re-taladro-cable", "taladros-percutores", "single-product", "Bosch Professional GSB 13 RE: Análisis del Clásico con Cable", "bosch gsb 13 re", ["Bosch GSB 13 RE", "Bosch EasyImpact 600", "Makita HP1631K"], false],
  ["einhell-tp-cd-18-50-li-i-bl", "taladros-percutores", "single-product", "Einhell TP-CD 18/50 Li-i BL: Análisis Power X-Change", "einhell tp cd 18 50 li i bl", ["Einhell TP-CD 18/50 Li-i BL", "Einhell TE-CD 18/40", "Black+Decker BDCHD18KB"], false],
  ["black-decker-bdchd18kb-percutor", "taladros-percutores", "single-product", "Black+Decker BDCHD18KB 18V: Análisis para Bricolaje en Casa", "black decker bdchd18kb", ["Black+Decker BDCHD18KB", "Einhell TE-CD 18/40 Li-i", "Bosch UniversalImpact 18"], false],
  ["stanley-fatmax-sfmcd715-v20", "taladros-percutores", "single-product", "Stanley FatMax SFMCD715 V20: Análisis Calidad-Precio 18V", "stanley fatmax sfmcd715", ["Stanley FatMax SFMCD715", "Einhell TP-CD 18/50", "DeWalt DCD778"], false],

  // Rotomartillos & Impacto (10)
  ["bosch-professional-gbh-2-26-f", "rotomartillos-impacto", "single-product", "Bosch Professional GBH 2-26 F: Análisis del Rey SDS-Plus", "bosch professional gbh 2 26 f", ["Bosch GBH 2-26 F", "Bosch GBH 2-28 F", "Makita HR2470"], true],
  ["makita-hr2470-martillo-ligero", "rotomartillos-impacto", "single-product", "Makita HR2470 SDS-Plus 780W: Análisis y Opiniones en Obra", "makita hr2470 analisis", ["Makita HR2470", "Bosch GBH 2-26 F", "DeWalt D25133K"], true],
  ["bosch-professional-gbh-2-28-f", "rotomartillos-impacto", "single-product", "Bosch Professional GBH 2-28 F: Análisis 3.2 J y KickBack", "bosch gbh 2 28 f", ["Bosch GBH 2-28 F", "Bosch GBH 2-26 F", "Makita HR2630"], false],
  ["dewalt-d25133k-rotomartillo", "rotomartillos-impacto", "single-product", "DeWalt D25133K SDS-Plus 800W: Análisis y Rendimiento", "dewalt d25133k rotomartillo", ["DeWalt D25133K", "Makita HR2470", "Bosch GBH 2-26 F"], false],
  ["dewalt-dch273-sds-plus-bateria", "rotomartillos-impacto", "single-product", "DeWalt DCH273 18V/20V XR: Análisis del Rotomartillo a Batería", "dewalt dch273 rotomartillo", ["DeWalt DCH273", "Bosch GBH 18V-26 F", "Makita DHR243"], false],
  ["makita-dhr171-rotomartillo-compacto", "rotomartillos-impacto", "single-product", "Makita DHR171 18V LXT: Análisis del SDS-Plus Ultraligero", "makita dhr171 analisis", ["Makita DHR171", "Makita DHR202", "Bosch GBH 18V-22"], false],
  ["dewalt-dcf850-atomic-impacto", "rotomartillos-impacto", "single-product", "DeWalt DCF850 Atomic: Análisis del Atornillador 205 Nm", "dewalt dcf850 atomic", ["DeWalt DCF850", "DeWalt DCF887", "Milwaukee M18 FID3"], false],
  ["bosch-gdx-18v-200-freak", "rotomartillos-impacto", "single-product", "Bosch GDX 18V-200 (Freak): Análisis 2 en 1 Hex + 1/2\"", "bosch gdx 18v 200 freak", ["Bosch GDX 18V-200", "Bosch GDR 18V-200", "DeWalt DCF850"], false],
  ["makita-dtd172-atornillador-impacto", "rotomartillos-impacto", "single-product", "Makita DTD172 18V LXT: Análisis con 4 Modos Electrónicos", "makita dtd172 analisis", ["Makita DTD172", "Makita DTD152", "DeWalt DCF850"], false],
  ["einhell-herocco-18-20-sds-plus", "rotomartillos-impacto", "single-product", "Einhell Herocco 18/20 Brushless: Análisis Rotomartillo 2.2 J", "einhell herocco 18 20", ["Einhell Herocco 18/20", "Einhell TC-RH 900", "Makita DHR202"], false],

  // Tacos & Fijaciones (6)
  ["fischer-duopower-tacos-bimaterial", "tacos-fijaciones-pared", "single-product", "Fischer DuoPower: Análisis de los Tacos Multimaterial #1", "fischer duopower tacos", ["Fischer DuoPower 6/8/10 mm", "Fischer SX Plus", "Fischer DuoTec"], true],
  ["fischer-duotec-10-pladur", "tacos-fijaciones-pared", "single-product", "Fischer DuoTec 10: Análisis para Cargas Pesadas en Pladur", "fischer duotec 10 pladur", ["Fischer DuoTec 10", "Toggler SnapToggle", "Fischer DuoBlade"], false],
  ["toggler-snaptoggle-anclaje-drywall", "tacos-fijaciones-pared", "single-product", "Toggler SnapToggle: Análisis del Anclaje Metálico Drywall", "toggler snaptoggle drywall", ["Toggler SnapToggle 3/16 y 1/4", "Fischer DuoTec 10", "Fischer HM"], false],
  ["fischer-taco-quimico-fis-vl", "tacos-fijaciones-pared", "single-product", "Fischer Taco Químico FIS VL / P Plus: Análisis y Cargas", "fischer taco quimico fis vl", ["Fischer FIS VL 300 T", "Fischer Tamiz FIS H", "Sika AnchorFix-1"], false],
  ["fischer-duoblade-autoperforante", "tacos-fijaciones-pared", "single-product", "Fischer DuoBlade: Análisis del Taco Autoperforante Pladur", "fischer duoblade pladur", ["Fischer DuoBlade", "Fischer DuoPower", "Fischer GKM"], false],
  ["tapcon-tornillos-hormigon-sin-taco", "tacos-fijaciones-pared", "single-product", "Tornillos Tapcon Directos a Hormigón: Análisis y Broca Exacta", "tapcon tornillos hormigon", ["Tapcon 1/4 y 3/16 Hormigón", "Fischer UltraCut FBS II", "Fischer DuoPower"], false],

  // Guias, Detectores & Accesorios (6)
  ["bosch-gms-120-27-detector-pared", "guias-detectores-accesorios", "single-product", "Bosch GMS 120-27 Professional: Análisis Detector de Pared", "bosch gms 120 27 detector", ["Bosch GMS 120-27", "Bosch Truvo", "Bosch D-tect 120"], false],
  ["bosch-truvo-detector-cables", "guias-detectores-accesorios", "single-product", "Bosch Truvo 2ª Generación: Análisis Detector Doméstico", "bosch truvo detector cables", ["Bosch Truvo Gen 2", "Bosch GMS 120-27", "Zircon StudSensor"], false],
  ["wolfcraft-tecmobil-4522000", "guias-detectores-accesorios", "single-product", "Wolfcraft Tecmobil 4522000: Análisis del Soporte Móvil 90°", "wolfcraft tecmobil 4522000", ["Wolfcraft Tecmobil 4522000", "Milescraft DrillMate", "Wolfcraft Accumobil"], false],
  ["kreg-jig-320-agujeros-ocultos", "guias-detectores-accesorios", "single-product", "Kreg Jig 320 Pocket Hole: Análisis de la Guía de Carpintería", "kreg jig 320 analisis", ["Kreg Jig 320", "Kreg Jig 720PRO", "Wolfcraft Undercover Jig"], false],
  ["bosch-pbd-40-taladro-columna", "guias-detectores-accesorios", "single-product", "Bosch PBD 40: Análisis del Taladro de Columna Digital", "bosch pbd 40 taladro columna", ["Bosch PBD 40", "Einhell TC-BD 630/1", "Wolfcraft Columna 5027000"], false],
  ["drill-doctor-750x-afilador-brocas", "guias-detectores-accesorios", "single-product", "Drill Doctor 750X: Análisis del Afilador de Brocas HSS/Co", "drill doctor 750x afilador brocas", ["Drill Doctor 750X", "Drill Doctor 500X", "Bosch S41 Afilador"], false],

  // ================= PRODUCT-TYPE (34) =================
  ["mejores-coronas-perforadoras-bimetalicas-diamante", "brocas-madera-coronas", "product-type", "Mejores Coronas Perforadoras: Bimetálicas, Carburo y Diamante", "mejores coronas perforadoras", ["Bosch Expert Tough Material", "Milwaukee Hole Dozer", "Wolfcraft 5985000", "DeWalt Bi-Metal"], true],
  ["mejores-brocas-escalonadas-metal", "brocas-metal-inoxidable", "product-type", "Mejores Brocas Escalonadas Cónicas para Chapa y Metal", "mejores brocas escalonadas metal", ["Bosch HSS Step Drill", "Milwaukee Shockwave Step Bit", "Ruko Terrax Escalonada", "DeWalt Impact Step Bit"], true],
  ["mejores-brocas-largas-pasamuros-hormigon", "brocas-hormigon-pared", "product-type", "Mejores Brocas Largas Pasamuros (400–1000 mm) para Hormigón", "mejores brocas largas pasamuros", ["Bosch SDS-Plus-5X 600 mm", "DeWalt Extreme 450 mm", "Makita Nemesis Larga", "Alpen SDS-Plus F8"], false],
  ["mejores-brocas-sds-max-hormigon-demolicion", "brocas-hormigon-pared", "product-type", "Mejores Brocas SDS-Max para Martillos Pesados y Piedra", "mejores brocas sds max", ["Bosch Expert SDS-Max-8X", "DeWalt SDS-Max XLR", "Makita Nemesis Max", "Milwaukee MX4 SDS-Max"], false],
  ["mejores-brocas-piedra-natural-granito-marmol", "brocas-hormigon-pared", "product-type", "Mejores Brocas para Granito, Mármol y Piedra Natural", "mejores brocas para granito y marmol", ["Bosch Expert HEX-9 HardCeramic", "Rubi Drygres Premium", "Alpen CeraDia", "Bosch CYL-5"], false],
  ["mejores-brocas-widia-vastago-cilindrico", "brocas-hormigon-pared", "product-type", "Mejores Brocas de Widia Cilíndricas para Taladro Percutor", "mejores brocas de widia cilindricas", ["Bosch CYL-5 Blue Granite", "Bosch CYL-3", "DeWalt Extreme Masonry", "Alpen Profi Beton"], false],
  ["mejores-coronas-diamante-porcelanato-amoladora", "brocas-porcelanato-vidrio", "product-type", "Mejores Coronas de Diamante M14 para Porcelanato en Amoladora", "mejores coronas diamante amoladora porcelanato", ["Bosch Dry Speed M14", "Rubi Drygres Premium M14", "Milwaukee Diamond Max M14", "Montolit Mondrillo"], false],
  ["mejores-brocas-azulejos-bano-sin-percusion", "brocas-porcelanato-vidrio", "product-type", "Mejores Brocas para Azulejos de Baño y Cocina sin Astillar", "mejores brocas para azulejos bano", ["Bosch CYL-9 Ceramic", "Alpen Keramik", "Bosch Expert HEX-9", "Irwin Tile Bit"], false],
  ["mejores-brocas-punta-lanza-ceramica-cristal", "brocas-porcelanato-vidrio", "product-type", "Mejores Brocas Punta de Lanza para Cerámica y Cristal", "mejores brocas punta de lanza", ["Alpen Keramik & Glass", "Bosch CYL-9 Ceramic", "Dewalt DW5572", "Wolfcraft Cerámica"], false],
  ["mejores-brocas-titanio-hss-tin-metal", "brocas-metal-inoxidable", "product-type", "Mejores Brocas de Titanio HSS-TiN para Metal y Aluminio", "mejores brocas de titanio hss tin", ["Milwaukee Shockwave Red Hex TiN", "DeWalt Extreme Titanium", "Bosch X-Line TiN", "Makita HSS-TiN"], false],
  ["mejores-brocas-impacto-hexagonal-1-4", "brocas-metal-inoxidable", "product-type", "Mejores Brocas Hexagonales 1/4\" para Atornillador de Impacto", "mejores brocas hexagonales atornillador impacto", ["Milwaukee Shockwave Impact Duty", "Bosch Expert HEX-9", "DeWalt Impact Ready", "Makita Impact Premier"], false],
  ["mejores-extractores-tornillos-rotos-barridos", "brocas-metal-inoxidable", "product-type", "Mejores Extractores de Tornillos Rotos y Cabezas Barridas", "mejores extractores de tornillos rotos", ["Alden Grabit Pro", "Irwin Hanson EX-5", "Neiko Left-Hand Cobalt", "Bosch Screw Extractor"], false],
  ["mejores-aceites-corte-refrigerantes-taladrar-metal", "brocas-metal-inoxidable", "product-type", "Mejores Aceites de Corte y Lubricantes para Taladrar Metal", "mejores aceites de corte taladrar metal", ["WD-40 Specialist Aceite de Corte", "3-EN-UNO Profesional Corte", "Ruko Spray Refrigerante", "Tap Magic EP-Xtra"], false],
  ["mejores-brocas-forstner-bisagras-cazoleta", "brocas-madera-coronas", "product-type", "Mejores Brocas Forstner (15–35 mm) para Bisagras y Madera", "mejores brocas forstner madera", ["CMT Orange Tools Forstner", "Fisch Wave Cutter", "Wolfcraft Forstner 35 mm", "Bosch Forstner Set"], false],
  ["mejores-brocas-pala-planas-madera", "brocas-madera-coronas", "product-type", "Mejores Brocas de Pala (Planas) para Agujeros Rápidos en Madera", "mejores brocas de pala madera", ["Bosch Expert Self Cut Speed", "Irwin Speedbor Blue-Groove", "DeWalt Extreme Flatwood", "Makita D-72883"], false],
  ["mejores-brocas-salomonicas-vigas-madera", "brocas-madera-coronas", "product-type", "Mejores Brocas Salomónicas (Helicoidales) para Vigas Gruesas", "mejores brocas salomonicas madera", ["Bosch Professional Auger", "Irwin WeldTec Ship Auger", "DeWalt Heavy Duty Auger", "CMT Brocas Salomónicas"], false],
  ["mejores-brocas-avellanadoras-madera-metal", "brocas-madera-coronas", "product-type", "Mejores Brocas Avellanadoras para Ocultar Tornillos al Ras", "mejores brocas avellanadoras", ["Wolfcraft 2540000", "DeWalt Flip Drive", "FTG USA Countersink", "Bosch Avellanador 90°"], false],
  ["mejores-coronas-68-mm-cajas-electricas-pladur", "brocas-madera-coronas", "product-type", "Mejores Coronas de 68 mm para Cajas Eléctricas en Pladur y Pared", "mejores coronas 68 mm cajas electricas", ["Wolfcraft 5985000 68 mm", "Bosch SDS-Plus Core 68 mm", "Bosch Expert Tough Material 68 mm", "Ruko Bimetálica 68 mm"], false],
  ["mejores-taladros-percutores-menos-100-euros", "taladros-percutores", "product-type", "Mejores Taladros Percutores por Menos de 100 € / $", "mejores taladros percutores baratos menos 100", ["Einhell TE-CD 18/40 Li-i", "Black+Decker BDCHD18KB", "Bosch GSB 13 RE", "Bosch EasyImpact 600"], false],
  ["mejores-taladros-profesionales-obra-alta-gama", "taladros-percutores", "product-type", "Mejores Taladros Percutores Profesionales de Alto Par (>90 Nm)", "mejores taladros profesionales alto par", ["Milwaukee M18 FUEL 2904-20", "DeWalt DCD999", "Makita DHP486 / XPH14Z", "Bosch GSB 18V-150 C"], false],
  ["mejores-taladros-brushless-sin-escobillas", "taladros-percutores", "product-type", "Mejores Taladros Brushless (Sin Escobillas) Calidad-Precio", "mejores taladros brushless sin escobillas", ["DeWalt DCD796", "Bosch GSB 18V-55", "Makita DHP484", "Einhell TP-CD 18/50 Li-i BL"], false],
  ["mejores-kits-combo-taladro-atornillador-impacto", "taladros-percutores", "product-type", "Mejores Kits Combo Taladro Percutor + Atornillador de Impacto", "mejores kits combo taladro y atornillador impacto", ["DeWalt DCK266P2", "Makita DLX2131JX1", "Bosch GSB+GDX 18V Kit", "Milwaukee M18 FUEL 3697-22"], false],
  ["mejores-atornilladores-electricos-pequenos-muebles", "taladros-percutores", "product-type", "Mejores Atornilladores Eléctricos Pequeños para Montar Muebles", "mejores atornilladores electricos muebles", ["Bosch IXO 7", "Bosch GO 3", "Worx WX240", "Black+Decker CS3651LC"], false],
  ["mejores-rotomartillos-cinceladores-demolicion-reforma", "rotomartillos-impacto", "product-type", "Mejores Martillos Perforadores con Función Cincelador (3 Modos)", "mejores martillos perforadores cinceladores", ["Bosch GBH 2-28 F", "Makita HR2630", "DeWalt D25134K", "Einhell TE-RH 32 4F"], false],
  ["mejores-rotomartillos-baratos-bricolaje", "rotomartillos-impacto", "product-type", "Mejores Rotomartillos SDS-Plus Económicos para Reformas en Casa", "mejores rotomartillos baratos casa", ["Einhell TC-RH 900", "Stanley FatMax FME1250K", "Bosch PBH 2100 RE", "Worx WX339"], false],
  ["mejores-llaves-impacto-1-2-ruedas-taller", "rotomartillos-impacto", "product-type", "Mejores Llaves de Impacto 1/2\" para Tuercas y Taller", "mejores llaves de impacto 1 2", ["DeWalt DCF891", "Milwaukee M18 FMTIW2F12", "Bosch GDS 18V-400", "Einhell Impaxxo 18/400"], false],
  ["mejores-tacos-ladrillo-hueco-pared-antigua", "tacos-fijaciones-pared", "product-type", "Mejores Tacos para Ladrillo Hueco y Paredes Antiguas Que Se Deshacen", "mejores tacos para ladrillo hueco", ["Fischer DuoPower", "Fischer Taco Químico FIS VL + Tamiz", "Fischer UX Universal", "Index Taco Químico"], false],
  ["mejores-anclajes-metalicos-hormigon-cargas-criticas", "tacos-fijaciones-pared", "product-type", "Mejores Anclajes Metálicos y Pernos de Expansión para Hormigón", "mejores anclajes metalicos hormigon", ["Fischer FAZ II Plus", "Fischer FBN II", "Index MTH", "Tapcon Hormigón"], false],
  ["mejores-kits-tacos-tornillos-surtidos-casa", "tacos-fijaciones-pared", "product-type", "Mejores Maletines Surtidos de Tacos y Tornillos para Casa", "mejores kits surtidos tacos y tornillos", ["Fischer DuoPower Box 300 pzs", "Fischer Meister-Box", "Wolfcraft Set Tacos", "Index Maletín Universal"], false],
  ["mejores-colectores-polvo-taladro-pared", "guias-detectores-accesorios", "product-type", "Mejores Colectores y Recogedores de Polvo para Taladrar Limpio", "mejores colectores de polvo para taladro", ["Bosch GDE 68", "Kärcher DDC 50", "Wolfcraft 4096000", "Bosch GDE 18V-16"], false],
  ["mejores-afiladores-brocas-metal-casa", "guias-detectores-accesorios", "product-type", "Mejores Afiladores de Brocas Eléctricos y Accesorios de Taladro", "mejores afiladores de brocas", ["Drill Doctor 750X", "Drill Doctor 500X", "Bosch S41", "Einhell BG-BS 13"], false],
  ["mejores-plantillas-agujeros-ocultos-pocket-hole", "guias-detectores-accesorios", "product-type", "Mejores Plantillas de Agujeros Ocultos (Pocket Hole) Carpintería", "mejores plantillas agujeros ocultos pocket hole", ["Kreg Jig 320", "Kreg Jig 720PRO", "Wolfcraft Undercover Jig", "Milescraft PocketJig 200"], false],
  ["mejores-portabrocas-metalicos-repuesto-adaptadores-sds", "guias-detectores-accesorios", "product-type", "Mejores Portabrocas Metálicos de Repuesto y Adaptadores SDS-Plus", "mejores portabrocas repuesto adaptador sds", ["Röhm Supra SK 13 mm", "Bosch Portabrocas Rápido 13 mm", "Bosch Adaptador SDS-Plus", "DeWalt DT7005"], false],
  ["mejores-taladros-columna-banco-taller", "guias-detectores-accesorios", "product-type", "Mejores Taladros de Columna y Banco para Precisión en Taller", "mejores taladros de columna banco", ["Bosch PBD 40", "Einhell TC-BD 630/1", "Scheppach DP16VLS", "Makita TB131"], false],

  // ================= VS-COMPARISON (26) =================
  ["dewalt-dcd796-vs-makita-dhp484", "taladros-percutores", "vs-comparison", "DeWalt DCD796 vs Makita DHP484: Comparativa 18V Brushless", "dewalt dcd796 vs makita dhp484", ["DeWalt DCD796", "Makita DHP484"], true],
  ["bosch-gbh-2-26-f-vs-gbh-2-28-f", "rotomartillos-impacto", "vs-comparison", "Bosch GBH 2-26 F vs GBH 2-28 F: Diferencias y Cuál Comprar", "bosch gbh 2 26 vs gbh 2 28", ["Bosch Professional GBH 2-26 F", "Bosch Professional GBH 2-28 F"], true],
  ["bosch-cyl-9-vs-alpen-profi-multicut", "brocas-hormigon-pared", "vs-comparison", "Bosch Expert CYL-9 vs Alpen Profi Multicut: Duelo Multimaterial", "bosch cyl 9 vs alpen profi multicut", ["Bosch Expert CYL-9 MultiConstruction", "Alpen Profi Multicut"], false],
  ["bosch-sds-plus-7x-vs-milwaukee-mx4", "brocas-hormigon-pared", "vs-comparison", "Bosch Expert SDS-Plus-7X vs Milwaukee MX4: Hormigón Armado", "bosch sds plus 7x vs milwaukee mx4", ["Bosch Expert SDS-Plus-7X", "Milwaukee MX4 4-Cut"], false],
  ["makita-nemesis-2-vs-dewalt-extreme-sds-plus", "brocas-hormigon-pared", "vs-comparison", "Makita Nemesis II vs DeWalt Extreme SDS-Plus: Comparativa", "makita nemesis vs dewalt extreme sds plus", ["Makita Nemesis II", "DeWalt Extreme SDS-Plus"], false],
  ["bosch-hex-9-hardceramic-vs-rubi-drygres", "brocas-porcelanato-vidrio", "vs-comparison", "Bosch Expert HEX-9 HardCeramic vs Rubi Drygres 4DRILL", "bosch hex 9 hardceramic vs rubi drygres", ["Bosch Expert HEX-9 HardCeramic", "Rubi Drygres 4DRILL"], false],
  ["alpen-ceradia-vs-bosch-hex-9-hardceramic", "brocas-porcelanato-vidrio", "vs-comparison", "Alpen CeraDia vs Bosch HEX-9 HardCeramic: Cuál Dura Más", "alpen ceradia vs bosch hex 9", ["Alpen CeraDia", "Bosch Expert HEX-9 HardCeramic"], false],
  ["rubi-drygres-vs-easy-gres-diamante", "brocas-porcelanato-vidrio", "vs-comparison", "Rubi Drygres (Seco) vs Rubi Easy Gres (Agua): Cuál Elegir", "rubi drygres vs easy gres", ["Rubi Drygres 4DRILL", "Rubi Easy Gres"], false],
  ["bosch-hss-co-vs-dewalt-hss-co-cobalto", "brocas-metal-inoxidable", "vs-comparison", "Bosch Pro HSS-Co vs DeWalt DT4957 HSS-Co: Acero Inoxidable", "bosch hss co vs dewalt hss co", ["Bosch Pro HSS-Co 5%", "DeWalt HSS-Co DT4957"], false],
  ["milwaukee-shockwave-tin-vs-bosch-pointteq", "brocas-metal-inoxidable", "vs-comparison", "Milwaukee Shockwave TiN vs Bosch PointTeQ HSS-G en Metal", "milwaukee shockwave vs bosch pointteq", ["Milwaukee Shockwave Red Hex HSS-G TiN", "Bosch PointTeQ HSS-G"], false],
  ["ruko-hss-co5-vs-izar-hss-co5", "brocas-metal-inoxidable", "vs-comparison", "Ruko HSS-Co5 vs Izar HSS-Co5: Duelo de Brocas de Taller", "ruko hss co5 vs izar hss co5", ["Ruko HSS-Co5 DIN 338", "Izar HSS-Co5 1016"], false],
  ["bosch-x-line-vs-makita-b-49373", "brocas-madera-coronas", "vs-comparison", "Bosch X-Line Titanium vs Makita B-49373: Mejor Maletín", "bosch x line vs makita b 49373", ["Bosch X-Line Titanium", "Makita B-49373 75 pzs"], false],
  ["bosch-x-line-vs-bosch-v-line", "brocas-madera-coronas", "vs-comparison", "Bosch X-Line vs Bosch V-Line: Diferencias Reales de Maletín", "bosch x line vs bosch v line", ["Bosch X-Line Titanium", "Bosch V-Line 83 pzs"], false],
  ["bosch-self-cut-speed-vs-irwin-speedbor", "brocas-madera-coronas", "vs-comparison", "Bosch Expert Self Cut Speed vs Irwin Speedbor en Madera", "bosch self cut speed vs irwin speedbor", ["Bosch Expert Self Cut Speed", "Irwin Speedbor Blue-Groove"], false],
  ["bosch-gsb-18v-55-vs-dewalt-dcd796", "taladros-percutores", "vs-comparison", "Bosch GSB 18V-55 vs DeWalt DCD796: Duelo Calidad-Precio", "bosch gsb 18v 55 vs dewalt dcd796", ["Bosch Professional GSB 18V-55", "DeWalt DCD796"], false],
  ["dewalt-dcd796-vs-dewalt-dcd805", "taladros-percutores", "vs-comparison", "DeWalt DCD796 vs DCD805: ¿Vale la Pena Dar el Salto?", "dewalt dcd796 vs dcd805", ["DeWalt DCD796", "DeWalt DCD805"], false],
  ["makita-dhp484-vs-makita-dhp485", "taladros-percutores", "vs-comparison", "Makita DHP484 vs DHP485: Engranajes Metálicos y Diferencias", "makita dhp484 vs dhp485", ["Makita DHP484", "Makita DHP485"], false],
  ["milwaukee-m18-fuel-vs-dewalt-dcd999", "taladros-percutores", "vs-comparison", "Milwaukee M18 FUEL 2904-20 vs DeWalt DCD999: Fuerza Bruta", "milwaukee m18 fuel vs dewalt dcd999", ["Milwaukee M18 FUEL 2904-20", "DeWalt DCD999"], false],
  ["einhell-tp-cd-18-50-vs-black-decker-bdchd18kb", "taladros-percutores", "vs-comparison", "Einhell TP-CD 18/50 vs Black+Decker BDCHD18KB: Casa 18V", "einhell vs black decker taladro 18v", ["Einhell TP-CD 18/50 Li-i BL", "Black+Decker BDCHD18KB"], false],
  ["bosch-gbh-2-26-f-vs-makita-hr2470", "rotomartillos-impacto", "vs-comparison", "Bosch GBH 2-26 F vs Makita HR2470: El Gran Duelo SDS-Plus", "bosch gbh 2 26 vs makita hr2470", ["Bosch GBH 2-26 F", "Makita HR2470"], false],
  ["dewalt-dch273-vs-bosch-gbh-18v-26", "rotomartillos-impacto", "vs-comparison", "DeWalt DCH273 vs Bosch GBH 18V-26 F: Rotomartillos 18V", "dewalt dch273 vs bosch gbh 18v 26", ["DeWalt DCH273", "Bosch GBH 18V-26 F"], false],
  ["dewalt-dcf850-vs-dewalt-dcf887", "rotomartillos-impacto", "vs-comparison", "DeWalt DCF850 Atomic vs DCF887: Tamaño vs Ergonomía", "dewalt dcf850 vs dcf887", ["DeWalt DCF850", "DeWalt DCF887"], false],
  ["fischer-duopower-vs-fischer-duotec", "tacos-fijaciones-pared", "vs-comparison", "Fischer DuoPower vs Fischer DuoTec: Cuándo Usar Cada Uno", "fischer duopower vs duotec", ["Fischer DuoPower", "Fischer DuoTec 10"], false],
  ["fischer-duotec-vs-toggler-snaptoggle", "tacos-fijaciones-pared", "vs-comparison", "Fischer DuoTec vs Toggler SnapToggle: Cargas en Pladur", "fischer duotec vs toggler snaptoggle", ["Fischer DuoTec 10", "Toggler SnapToggle"], false],
  ["bosch-gms-120-vs-bosch-truvo", "guias-detectores-accesorios", "vs-comparison", "Bosch GMS 120-27 vs Bosch Truvo: Qué Detector Comprar", "bosch gms 120 vs bosch truvo", ["Bosch GMS 120-27", "Bosch Truvo Gen 2"], false],
  ["wolfcraft-tecmobil-vs-milescraft-drillmate", "guias-detectores-accesorios", "vs-comparison", "Wolfcraft Tecmobil vs Milescraft DrillMate: Guía a 90°", "wolfcraft tecmobil vs milescraft drillmate", ["Wolfcraft Tecmobil 4522000", "Milescraft DrillMate"], false],

  // ================= BRAND (14) =================
  ["mejores-brocas-bosch-expert-professional", "brocas-hormigon-pared", "brand", "Mejores Brocas Bosch Expert y Professional: Guía de Gamas", "mejores brocas bosch", ["Bosch Expert HEX-9", "Bosch CYL-9", "Bosch SDS-Plus-7X", "Bosch Pro HSS-Co"], false],
  ["mejores-brocas-alpen-catalogo", "brocas-porcelanato-vidrio", "brand", "Mejores Brocas Alpen: Catálogo para Porcelánico y Hormigón", "mejores brocas alpen", ["Alpen Profi Multicut", "Alpen CeraDia", "Alpen HSS-Cobalt", "Alpen Keramik"], false],
  ["mejores-brocas-rubi-porcelanato", "brocas-porcelanato-vidrio", "brand", "Mejores Brocas y Coronas Rubi para Cerámica y Porcelanato", "mejores brocas rubi", ["Rubi Drygres 4DRILL", "Rubi Easy Gres", "Rubi Drygres Premium"], false],
  ["mejores-brocas-milwaukee-shockwave-mx4", "brocas-metal-inoxidable", "brand", "Mejores Brocas Milwaukee: Shockwave Impact y MX4 SDS-Plus", "mejores brocas milwaukee", ["Milwaukee Shockwave HSS-G TiN", "Milwaukee MX4", "Milwaukee Diamond Max", "Milwaukee Hole Dozer"], false],
  ["mejores-brocas-dewalt-extreme-toughcase", "brocas-madera-coronas", "brand", "Mejores Brocas y Maletines DeWalt Extreme y ToughCase", "mejores brocas dewalt", ["DeWalt ToughCase DT71569", "DeWalt Extreme 2 HSS-G", "DeWalt Extreme SDS-Plus", "DeWalt HSS-Co"], false],
  ["mejores-brocas-irwin-madera-metal", "brocas-madera-coronas", "brand", "Mejores Brocas Irwin: Speedbor Madera, Cobalto y Extractores", "mejores brocas irwin", ["Irwin Speedbor Blue-Groove", "Irwin Hanson EX-5", "Irwin Cobalt", "Irwin WeldTec"], false],
  ["mejores-taladros-bosch-professional-azul", "taladros-percutores", "brand", "Mejores Taladros Bosch Professional (Línea Azul vs Verde)", "mejores taladros bosch professional", ["Bosch GSB 18V-55", "Bosch GSB 18V-90 C", "Bosch GSR 12V-35 FC", "Bosch GSB 13 RE"], false],
  ["mejores-taladros-dewalt-xr-atomic", "taladros-percutores", "brand", "Mejores Taladros DeWalt 18V/20V XR y Atomic: Cuál Elegir", "mejores taladros dewalt", ["DeWalt DCD796", "DeWalt DCD805", "DeWalt DCD999", "DeWalt DCF850"], false],
  ["mejores-taladros-makita-lxt-18v", "taladros-percutores", "brand", "Mejores Taladros y Rotomartillos Makita 18V LXT y Cable", "mejores taladros makita", ["Makita DHP484", "Makita DHP487", "Makita HR2470", "Makita DHR171"], false],
  ["mejores-taladros-milwaukee-m18-m12-fuel", "taladros-percutores", "brand", "Mejores Taladros y Martillos Milwaukee M18 y M12 FUEL", "mejores taladros milwaukee", ["Milwaukee M18 FUEL 2904-20", "Milwaukee M12 FUEL FPD2", "Milwaukee M18 FHX", "Milwaukee M18 FID3"], false],
  ["mejores-taladros-black-decker-casa", "taladros-percutores", "brand", "Mejores Taladros Black+Decker para Bricolaje Doméstico", "mejores taladros black decker", ["Black+Decker BDCHD18KB", "Black+Decker BEH710", "Black+Decker BCD003C2K", "Black+Decker A7200-XJ"], false],
  ["mejores-taladros-einhell-power-x-change", "rotomartillos-impacto", "brand", "Mejores Taladros y Rotomartillos Einhell Power X-Change", "mejores taladros einhell", ["Einhell TP-CD 18/50 Li-i BL", "Einhell Herocco 18/20", "Einhell TC-RH 900", "Einhell TP-CI 18/250-C"], false],
  ["mejores-tacos-fischer-guia-completa", "tacos-fijaciones-pared", "brand", "Mejores Tacos y Anclajes Fischer: DuoPower, DuoTec y Químico", "mejores tacos fischer", ["Fischer DuoPower", "Fischer DuoTec 10", "Fischer DuoBlade", "Fischer FIS VL"], false],
  ["mejores-accesorios-wolfcraft-perforacion", "guias-detectores-accesorios", "brand", "Mejores Guías, Coronas y Soportes Wolfcraft para Taladro", "mejores accesorios wolfcraft taladro", ["Wolfcraft Tecmobil 4522000", "Wolfcraft Accumobil 4685000", "Wolfcraft 5985000", "Wolfcraft Undercover Jig"], false],
];

// ================= INFORMATIONAL (140 — Google Trends Driven, 0% Doorway Pages) =================
// Format: [slug, cluster, title, primaryKeyword, amazonBrandsModels, day1Priority]
const INFO_SPECS = [
  // Cluster 1: Hormigon, Concreto y Mamposteria (18)
  ["como-taladrar-hormigon-armado-sin-quemar-broca", "brocas-hormigon-pared", "Cómo Taladrar Hormigón Armado sin Quemar la Broca", "como taladrar hormigon armado", ["Bosch Expert SDS-Plus-7X", "Bosch GBH 2-26 F"], true],
  ["que-hacer-cuando-broca-toca-hierro-varilla-hormigon", "brocas-hormigon-pared", "Qué Hacer si la Broca Toca Hierro o Varilla en el Hormigón", "broca toca hierro varilla hormigon", ["Bosch Expert SDS-Plus-7X", "Diablo Rebar Demon"], true],
  ["como-taladrar-ladrillo-hueco-sin-reventar", "brocas-hormigon-pared", "Cómo Taladrar Ladrillo Hueco sin Reventar el Tabique", "como taladrar ladrillo hueco", ["Bosch Expert CYL-9 MultiConstruction", "Fischer DuoPower"], true],
  ["por-que-mi-taladro-no-entra-en-la-pared-hormigon", "brocas-hormigon-pared", "Por Qué Mi Taladro No Entra en la Pared de Hormigón (Solución)", "por que mi taladro no entra en la pared", ["Bosch GBH 2-26 F", "Bosch CYL-5"], false],
  ["como-perforar-techo-hormigon-bovedilla-sin-polvo", "brocas-hormigon-pared", "Cómo Perforar un Techo de Hormigón o Bovedilla con Seguridad", "como perforar techo hormigon bovedilla", ["Bosch GDE 68", "Bosch Expert SDS-Plus-7X"], false],
  ["diferencia-broca-widia-2-filos-vs-4-filos", "brocas-hormigon-pared", "Broca de 2 Filos vs 4 Filos en Hormigón: Diferencias Reales", "diferencia broca 2 filos vs 4 filos", ["Bosch SDS-Plus-7X", "Milwaukee MX4"], false],
  ["como-taladrar-bloque-hormigon-termoarcilla-ytong", "brocas-hormigon-pared", "Cómo Taladrar Bloque de Hormigón, Termoarcilla y Hormigón Celular", "como taladrar termoarcilla bloque hormigon", ["Bosch CYL-9 MultiConstruction", "Fischer DuoPower"], false],
  ["como-perforar-piedra-natural-muro-fachada", "brocas-hormigon-pared", "Cómo Perforar Piedra Natural, Granito y Muros de Fachada", "como perforar piedra natural granito", ["Bosch Expert SDS-Plus-7X", "Alpen Profi Beton"], false],
  ["cuando-usar-broca-multimaterial-vs-widia", "brocas-hormigon-pared", "Broca Multimaterial vs Broca de Widia: Cuándo Usar Cada Una", "broca multimaterial vs broca widia", ["Bosch Expert CYL-9 MultiConstruction", "Bosch CYL-5"], false],
  ["como-perforar-suelo-terrazo-baldosa-exterior", "brocas-hormigon-pared", "Cómo Taladrar Suelo de Terrazo y Baldosa Hidráulica sin Grietas", "como taladrar suelo terrazo", ["Bosch Expert HEX-9 HardCeramic", "Bosch CYL-5"], false],
  ["como-hacer-agujero-pasamuros-tubo-aire-acondicionado", "brocas-hormigon-pared", "Cómo Hacer un Agujero Pasamuros para Aire Acondicionado o Cables", "como hacer agujero pasamuros pared", ["Bosch SDS-Plus Core 68 mm", "Bosch GBH 2-28 F"], false],
  ["como-saber-de-que-material-es-una-pared-antes-taladrar", "brocas-hormigon-pared", "Cómo Saber si tu Pared es Pladur, Ladrillo Hueco u Hormigón", "como saber de que material es una pared", ["Bosch GMS 120-27", "Fischer DuoPower"], false],
  ["velocidad-rpm-ideal-perforar-hormigon-ladrillo", "brocas-hormigon-pared", "Velocidad RPM Ideal para Taladrar Hormigón, Ladrillo y Piedra", "rpm ideal taladrar hormigon ladrillo", ["Bosch GSB 18V-55", "Bosch CYL-5"], false],
  ["como-evitar-que-salte-yeso-pintura-al-taladrar", "brocas-hormigon-pared", "Cómo Evitar que Salte el Yeso y la Pintura al Taladrar Pared", "evitar que salte yeso al taladrar", ["Bosch CYL-9 MultiConstruction", "Wolfcraft 4096000"], false],
  ["como-perforar-tejas-pizarra-sin-romperlas", "brocas-hormigon-pared", "Cómo Perforar Tejas de Barro y Pizarra sin Quebrarlas", "como perforar tejas y pizarra", ["Bosch Expert HEX-9 HardCeramic", "Alpen Profi Multicut"], false],
  ["como-limpiar-agujero-hormigon-antes-taco-quimico", "brocas-hormigon-pared", "Cómo Limpiar el Polvo de un Agujero en Hormigón para Máximo Agarre", "limpiar polvo agujero hormigon taco", ["Fischer FIS VL", "Bosch GDE 68"], false],
  ["como-identificar-broca-pared-metal-madera-punta", "brocas-hormigon-pared", "Cómo Diferenciar Brocas de Pared, Metal y Madera por la Punta", "como diferenciar brocas madera metal pared", ["Bosch X-Line Titanium", "Makita B-49373"], false],
  ["profundidad-exacta-agujero-pared-segun-taco", "brocas-hormigon-pared", "Cuánta Profundidad Debe Tener el Agujero Respecto al Taco", "profundidad agujero pared segun taco", ["Fischer DuoPower", "Bosch GSB 18V-55"], false],

  // Cluster 2: Porcelanato, Ceramica y Vidrio (17)
  ["como-perforar-porcelanato-sin-romperlo-paso-a-paso", "brocas-porcelanato-vidrio", "Cómo Perforar Porcelanato sin Romperlo: Guía Paso a Paso", "como perforar porcelanato sin romperlo", ["Bosch Expert HEX-9 HardCeramic", "Rubi Drygres 4DRILL"], true],
  ["como-perforar-azulejos-bano-sin-romper", "brocas-porcelanato-vidrio", "Cómo Taladrar Azulejos de Baño y Cocina sin Que Resbale la Broca", "como taladrar azulejos bano sin romper", ["Bosch CYL-9 Ceramic", "Alpen Keramik & Glass"], true],
  ["como-perforar-vidrio-espejos-sin-romper", "brocas-porcelanato-vidrio", "Cómo Perforar Vidrio, Botellas y Espejos sin Que Se Rajen", "como perforar vidrio sin romper", ["Alpen Keramik & Glass", "Dremel 662 Diamante"], true],
  ["se-puede-taladrar-vidrio-templado-mampara", "brocas-porcelanato-vidrio", "¿Se Puede Taladrar Vidrio Templado o una Mampara de Ducha?", "se puede taladrar vidrio templado", ["Bosch Expert HEX-9 HardCeramic", "Alpen Keramik"], false],
  ["taladrar-en-la-junta-o-en-el-centro-del-azulejo", "brocas-porcelanato-vidrio", "¿Conviene Taladrar en la Junta o en el Centro del Azulejo?", "taladrar junta o centro azulejo", ["Bosch Expert HEX-9 HardCeramic", "Fischer DuoPower"], false],
  ["como-refrigerar-brocas-diamante-porcelanato", "brocas-porcelanato-vidrio", "Cómo Refrigerar Brocas de Diamante en Seco y con Agua", "como refrigerar brocas diamante porcelanato", ["Rubi Easy Gres", "Rubi Drygres 4DRILL"], false],
  ["como-hacer-agujero-drenaje-macetas-ceramica-barro", "brocas-porcelanato-vidrio", "Cómo Hacer Agujeros de Drenaje en Macetas de Cerámica y Barro", "hacer agujero drenaje macetas ceramica", ["Bosch CYL-9 Ceramic", "Alpen Keramik & Glass"], false],
  ["como-instalar-mampara-ducha-sobre-porcelanato", "brocas-porcelanato-vidrio", "Cómo Taladrar Porcelanato para Instalar una Mampara de Ducha", "taladrar porcelanato instalar mampara ducha", ["Bosch Expert HEX-9 HardCeramic", "Fischer DuoPower 6x30"], false],
  ["como-perforar-marmol-encimera-silestone-cuarzo", "brocas-porcelanato-vidrio", "Cómo Perforar Mármol, Granito y Encimeras de Cuarzo o Silestone", "como perforar marmol encimera silestone", ["Rubi Drygres 4DRILL", "Bosch Dry Speed M14"], false],
  ["como-colgar-espejo-accesorios-bano-sobre-azulejo", "brocas-porcelanato-vidrio", "Cómo Colgar Toalleros y Espejos sobre Azulejos sin Grietas", "colgar accesorios bano sobre azulejos", ["Bosch Expert HEX-9 HardCeramic", "Fischer DuoPower"], false],
  ["por-que-se-quema-broca-porcelanato-y-como-evitarlo", "brocas-porcelanato-vidrio", "Por Qué Se Quema la Broca en Porcelanato y Cómo Alargar su Vida", "por que se quema broca porcelanato", ["Bosch Expert HEX-9 HardCeramic", "Rubi Drygres"], false],
  ["broca-diamante-seco-vs-carburo-porcelanico", "brocas-porcelanato-vidrio", "Broca de Diamante vs Carburo Asimétrico en Gres Porcelánico", "broca diamante vs carburo porcelanato", ["Rubi Drygres 4DRILL", "Bosch Expert HEX-9 HardCeramic"], false],
  ["como-hacer-agujero-grande-grifo-enchufe-azulejo", "brocas-porcelanato-vidrio", "Cómo Hacer Agujeros Grandes de 35–68 mm en Azulejo para Grifos", "hacer agujero grande azulejo grifo enchufe", ["Bosch Dry Speed M14", "Rubi Drygres Premium"], false],
  ["como-usar-guia-ventosa-para-no-desviar-broca-ceramica", "brocas-porcelanato-vidrio", "Cómo Usar una Guía con Ventosa para Taladrar Cerámica Exacta", "guia ventosa taladrar ceramica", ["Rubi Easy Gres", "Wolfcraft Guía Cerámica"], false],
  ["diferencia-ceramica-pasta-roja-vs-porcelanato-rectificado", "brocas-porcelanato-vidrio", "Cerámica de Pasta Roja vs Porcelanato Rectificado: Qué Broca Pide", "ceramica pasta roja vs porcelanato broca", ["Bosch CYL-9 Ceramic", "Bosch Expert HEX-9 HardCeramic"], false],
  ["como-tapar-disimular-agujero-mal-hecho-azulejo", "brocas-porcelanato-vidrio", "Cómo Reparar y Disimular un Agujero o Desconchado en Azulejo", "como reparar agujero azulejo bano", ["Bosch Expert HEX-9", "Fischer DuoPower"], false],
  ["perforar-porcelanato-con-taladro-vs-amoladora", "brocas-porcelanato-vidrio", "Perforar Porcelanato con Taladro vs Amoladora: Pros y Contras", "perforar porcelanato taladro vs amoladora", ["Bosch Dry Speed M14", "Rubi Drygres 4DRILL"], false],

  // Cluster 3: Metal, Acero Inoxidable y Chapa (18)
  ["como-perforar-acero-inoxidable-sin-quemar-broca", "brocas-metal-inoxidable", "Cómo Perforar Acero Inoxidable sin Quemar ni Destemplar la Broca", "como perforar acero inoxidable", ["Bosch Pro HSS-Co 5%", "WD-40 Specialist Aceite de Corte"], true],
  ["diferencia-brocas-hss-r-hss-g-hss-tin-hss-co", "brocas-metal-inoxidable", "HSS-R vs HSS-G vs HSS-TiN vs HSS-Co Cobalto: Guía Definitiva", "diferencia hss r hss g hss tin hss co", ["Bosch Pro HSS-Co", "Bosch PointTeQ HSS-G"], true],
  ["como-sacar-broca-rota-atascada-metal-pared", "brocas-metal-inoxidable", "Cómo Sacar una Broca Rota Atascada en Metal, Madera o Pared", "como sacar broca rota atascada", ["Alden Grabit Pro", "Irwin Hanson EX-5"], true],
  ["como-sacar-tornillo-cabeza-barrida-o-roto", "brocas-metal-inoxidable", "Cómo Sacar un Tornillo con la Cabeza Barrida, Pasada o Partida", "como sacar tornillo cabeza barrida", ["Alden Grabit Pro", "Irwin Hanson EX-5"], false],
  ["tabla-rpm-velocidades-taladrar-metal-diametro", "brocas-metal-inoxidable", "Tabla de RPM para Taladrar Hierro, Aluminio y Acero Inoxidable", "tabla rpm taladrar metal", ["Bosch Pro HSS-Co", "Bosch PBD 40"], false],
  ["que-aceite-lubricante-usar-para-taladrar-metal", "brocas-metal-inoxidable", "Qué Aceite de Corte o Lubricante Usar al Taladrar Metal y Aluminio", "que aceite usar para taladrar metal", ["WD-40 Specialist Aceite de Corte", "Bosch Pro HSS-Co"], false],
  ["como-perforar-hierro-grueso-viga-acero", "brocas-metal-inoxidable", "Cómo Perforar Hierro Grueso, Perfiles y Vigas IPN con Agujero Guía", "como perforar hierro grueso viga", ["DeWalt HSS-Co DT4957", "Bosch PointTeQ HSS-G"], false],
  ["como-perforar-aluminio-sin-que-se-pegue-viruta", "brocas-metal-inoxidable", "Cómo Taladrar Aluminio Limpiamente sin Empastar la Broca", "como taladrar aluminio sin pegar viruta", ["Bosch PointTeQ HSS-G", "Milwaukee Shockwave TiN"], false],
  ["como-usar-broca-escalonada-chapa-fina", "brocas-metal-inoxidable", "Cómo Usar una Broca Escalonada Cónica en Chapa, Cuadros y Metal", "como usar broca escalonada", ["Bosch HSS Step Drill", "Milwaukee Shockwave Step Bit"], false],
  ["angulo-punta-broca-118-vs-135-split-point", "brocas-metal-inoxidable", "Ángulo de Punta 118° vs 135° Split Point: Qué Significa al Cortar", "angulo broca 118 vs 135 split point", ["Bosch Pro HSS-Co", "Ruko HSS-Co5"], false],
  ["diferencia-cobalto-5-m35-vs-cobalto-8-m42", "brocas-metal-inoxidable", "Brocas Cobalto 5% (M35) vs Cobalto 8% (M42): Cuál Comprar", "cobalto 5 m35 vs cobalto 8 m42", ["Ruko HSS-Co5", "Izar HSS-Co5"], false],
  ["como-perforar-puerta-metalica-verja-reja-hierro", "brocas-metal-inoxidable", "Cómo Taladrar una Puerta Metálica, Marco o Reja de Hierro", "como taladrar puerta metalica hierro", ["DeWalt Extreme 2 HSS-G", "Milwaukee Shockwave TiN"], false],
  ["como-hacer-roscas-en-metal-broca-macho-roscar", "brocas-metal-inoxidable", "Tabla de Broca Previa para Machos de Roscar Métricos (M3 a M12)", "tabla broca para macho de roscar", ["Ruko HSS-Co5", "Bosch Pro HSS-Co"], false],
  ["como-perforar-cobre-laton-bronce-sin-enganches", "brocas-metal-inoxidable", "Cómo Perforar Latón, Cobre y Bronce sin que la Broca se Enganche", "como perforar laton cobre bronce", ["Bosch PointTeQ HSS-G", "DeWalt Extreme 2"], false],
  ["por-que-se-rompen-brocas-finas-metal-2-3-mm", "brocas-metal-inoxidable", "Por Qué Se Parten las Brocas Finas de 2–3 mm en Metal y Trucos", "por que se rompen brocas finas metal", ["Bosch PointTeQ HSS-G", "Bosch GSR 12V-15"], false],
  ["como-perforar-tornillo-partido-para-remache-pop", "brocas-metal-inoxidable", "Qué Broca Usar para Quitar Remaches Pop y Colocar Nuevos", "que broca usar para quitar remaches", ["DeWalt Extreme 2 HSS-G", "Milwaukee Shockwave TiN"], false],
  ["como-evitar-rebabas-al-taladrar-chapa-metalica", "brocas-metal-inoxidable", "Cómo Eliminar Rebabas y Hacer Avellanados Limpios en Metal", "eliminar rebabas avellanar metal", ["Bosch Avellanador 90°", "Bosch HSS Step Drill"], false],
  ["brocas-izquierda-para-que-sirven-extraccion", "brocas-metal-inoxidable", "Brocas de Corte a Izquierdas: Para Qué Sirven y Cómo Usarlas", "brocas corte a izquierdas para que sirven", ["Neiko Left-Hand Cobalt", "Alden Grabit Pro"], false],

  // Cluster 4: Madera, Coronas y Maletines (18)
  ["como-perforar-melamina-madera-sin-astillar", "brocas-madera-coronas", "Cómo Taladrar Melamina, MDF y Madera sin Astillar el Canto", "como taladrar melamina sin astillar", ["Bosch Brad-Point", "Wolfcraft Forstner"], true],
  ["como-hacer-agujero-bisagra-cazoleta-35-mm", "brocas-madera-coronas", "Cómo Hacer Agujeros de Bisagra de Cazoleta 35 mm con Broca Forstner", "agujero bisagra cazoleta 35 mm forstner", ["CMT Orange Tools Forstner", "Wolfcraft Forstner 35 mm"], true],
  ["como-hacer-agujeros-ocultos-pocket-hole-muebles", "brocas-madera-coronas", "Cómo Hacer Agujeros Ocultos (Pocket Hole) para Ensamblar Muebles", "como hacer agujeros ocultos pocket hole", ["Kreg Jig 320", "Wolfcraft Undercover Jig"], true],
  ["tipos-brocas-madera-3-puntas-pala-forstner-salomonica", "brocas-madera-coronas", "Tipos de Brocas para Madera: 3 Puntas, Pala, Forstner y Salomónica", "tipos de brocas para madera", ["Bosch Expert Self Cut Speed", "CMT Orange Tools Forstner"], false],
  ["como-pasar-cables-escritorio-corona-pasacables", "brocas-madera-coronas", "Cómo Hacer un Agujero Pasacables de 60 mm en un Escritorio", "hacer agujero pasacables escritorio", ["Bosch Expert Tough Material", "Wolfcraft 5985000"], false],
  ["como-instalar-paneles-acusticos-listones-madera-pared", "brocas-madera-coronas", "Cómo Instalar Paneles Acústicos de Listones de Madera en Pared", "como instalar paneles acusticos pared", ["Fischer DuoPower", "Bosch GSB 18V-55"], false],
  ["como-perforar-pvc-metacrilato-acrilico-sin-rajar", "brocas-madera-coronas", "Cómo Taladrar Metacrilato, Acrílico y Plástico PVC sin Rajarlo", "como taladrar metacrilato acrilico pvc", ["Bosch HSS Step Drill", "Bosch PointTeQ HSS-G"], false],
  ["como-usar-broca-avellanadora-esconder-tornillos", "brocas-madera-coronas", "Cómo Avellanar Madera para Ocultar Tornillos con Tapones al Ras", "como avellanar madera ocultar tornillos", ["Wolfcraft 2540000", "DeWalt Flip Drive"], false],
  ["como-taladrar-vigas-madera-gruesa-con-salomonica", "brocas-madera-coronas", "Cómo Perforar Vigas Gruesas y Traviesas con Broca Salomónica", "como perforar vigas madera salomonica", ["Bosch Professional Auger", "Irwin WeldTec"], false],
  ["como-hacer-agujeros-para-tubillones-espigas-madera", "brocas-madera-coronas", "Cómo Hacer Uniones con Tubillones y Espigas de Madera Exactas", "agujeros tubillones espigas madera", ["Wolfcraft Guía Tubillones", "Bosch Brad-Point"], false],
  ["como-instalar-cerradura-mirilla-digital-puerta-madera", "brocas-madera-coronas", "Cómo Perforar una Puerta para Instalar Cerradura o Mirilla Digital", "perforar puerta instalar cerradura mirilla", ["Bosch Expert Tough Material", "Bosch Expert Self Cut Speed"], false],
  ["que-broca-usar-para-madera-dura-roble-haya-ipe", "brocas-madera-coronas", "Qué Broca y Velocidad Usar en Maderas Duras (Roble, Haya, Ipe)", "broca para madera dura roble ipe", ["Fisch Wave Cutter", "Bosch Brad-Point"], false],
  ["como-usar-corona-perforadora-pladur-focos-downlight", "brocas-madera-coronas", "Cómo Hacer Agujeros de Focos Empotrados Downlight en Pladur", "agujeros focos downlight pladur corona", ["Wolfcraft 5985000", "Bosch Expert Tough Material"], false],
  ["como-hacer-agujero-ciego-profundidad-exacta-madera", "brocas-madera-coronas", "Cómo Hacer Agujeros Ciegos con Tope de Profundidad Exacto", "como hacer agujeros ciegos profundidad madera", ["Wolfcraft Topes Profundidad", "CMT Forstner"], false],
  ["broca-pala-vs-broca-forstner-cual-elegir", "brocas-madera-coronas", "Broca de Pala vs Broca Forstner: Acabado, Velocidad y Uso", "broca de pala vs broca forstner", ["Bosch Expert Self Cut Speed", "Wolfcraft Forstner"], false],
  ["como-montar-baldas-flotantes-soportes-invisibles", "brocas-madera-coronas", "Cómo Instalar Baldas Flotantes con Soportes Invisibles Rectos", "instalar baldas flotantes soportes invisibles", ["Wolfcraft Accumobil 4685000", "Fischer DuoPower 10"], false],
  ["como-instalar-escritorio-abatible-flotante-pared", "brocas-madera-coronas", "Cómo Montar un Escritorio Flotante Abatible Anclado a Pared", "montar escritorio flotante abatible pared", ["Fischer DuoPower 8x65", "DeWalt DCD796"], false],
  ["que-debe-traer-buen-maletin-brocas-bricolaje", "brocas-madera-coronas", "Qué Brocas Debe Traer un Buen Maletín de Bricolaje (Sin Relleno)", "que brocas debe traer maletin bricolaje", ["Bosch X-Line Titanium", "Makita B-49373"], false],

  // Cluster 5: Taladros Percutores y Atornilladores (17)
  ["diferencia-taladro-atornillador-vs-taladro-percutor", "taladros-percutores", "Taladro Atornillador vs Taladro Percutor: Diferencias Clave", "taladro atornillador vs taladro percutor", ["Bosch GSB 18V-55", "DeWalt DCD796"], true],
  ["como-regular-embrague-par-apriete-numeros-taladro", "taladros-percutores", "Qué Significan los Números 1–20 del Taladro y Cómo Ajustarlos", "que significan numeros del taladro par apriete", ["DeWalt DCD796", "Bosch GSB 18V-55"], true],
  ["taladro-12v-vs-18v-20v-cual-necesitas-en-casa", "taladros-percutores", "Taladro de 12V vs 18V/20V: Potencia Real y Cuál Conviene en Casa", "taladro 12v vs 18v cual elegir", ["Bosch GSR 12V-15", "Bosch GSB 18V-55"], true],
  ["que-es-motor-brushless-sin-escobillas-taladro", "taladros-percutores", "Motor Brushless vs Con Escobillas en Taladros: Ventajas Reales", "taladro brushless vs escobillas", ["DeWalt DCD796", "Makita DHP484"], false],
  ["taladro-con-cable-vs-bateria-ventajas-reales", "taladros-percutores", "Taladro con Cable vs Taladro a Batería: Cuándo Conviene Cada Uno", "taladro con cable vs bateria", ["Bosch GSB 13 RE", "Bosch GSB 18V-55"], false],
  ["como-destrabar-portabrocas-mandril-atascado", "taladros-percutores", "Cómo Destrabar un Portabrocas (Mandril) Atascado sin Romperlo", "como destrabar portabrocas mandril atascado", ["Röhm Supra SK 13 mm", "Bosch Portabrocas 13 mm"], false],
  ["como-cambiar-portabrocas-taladro-tornillo-izquierda", "taladros-percutores", "Cómo Cambiar el Portabrocas de un Taladro Paso a Paso", "como cambiar portabrocas taladro", ["Röhm Supra SK 13 mm", "Bosch Portabrocas Rápido"], false],
  ["que-son-los-nm-par-apriete-blando-duro-taladro", "taladros-percutores", "Qué Son los Nm (Par de Apriete) Blando y Duro en un Taladro", "que son los nm en un taladro", ["Milwaukee M18 FUEL 2904-20", "DeWalt DCD805"], false],
  ["diferencia-bateria-2ah-4ah-5ah-taladro-autonomia", "taladros-percutores", "Batería de 2 Ah vs 4 Ah vs 5 Ah en Taladros: Peso y Autonomía", "bateria 2ah vs 4ah vs 5ah taladro", ["DeWalt DCD796", "Makita DHP484"], false],
  ["por-que-echa-chispas-huele-quemado-taladro", "taladros-percutores", "Por Qué Echa Chispas o Huele a Quemado mi Taladro (Normal vs Avería)", "por que echa chispas taladro", ["Bosch GSB 13 RE", "Bosch GSB 18V-55"], false],
  ["velocidad-1-vs-velocidad-2-en-taladro-cuando-usar", "taladros-percutores", "Velocidad 1 vs Velocidad 2 en el Taladro: Cuándo Usar Cada Marcha", "velocidad 1 vs velocidad 2 taladro", ["DeWalt DCD796", "Makita DHP487"], false],
  ["que-significa-solo-cuerpo-baretool-comprar-amazon", "taladros-percutores", "Qué Significa 'Solo Cuerpo' (Tool Only) al Comprar Taladros en Amazon", "que significa solo cuerpo taladro amazon", ["DeWalt DCD796", "Makita DHP484"], false],
  ["como-cuidar-baterias-litio-taladro-para-que-duren", "taladros-percutores", "Cómo Cuidar y Almacenar Baterías de Litio 18V/20V para Duplicar su Vida", "como cuidar baterias litio taladro", ["Bosch GSB 18V-55", "Einhell Power X-Change"], false],
  ["compatibilidad-baterias-18v-20v-max-europa-usa", "taladros-percutores", "18V en Europa vs 20V MAX en América: ¿Son Exactamente lo Mismo?", "diferencia 18v vs 20v max taladros", ["DeWalt DCD796", "DeWalt DCD805"], false],
  ["portabrocas-10-mm-vs-13-mm-metalico-plastico", "taladros-percutores", "Portabrocas de 10 mm vs 13 mm (Plástico vs Metálico): Qué Cambia", "portabrocas 10 mm vs 13 mm", ["Bosch GSB 18V-55", "DeWalt DCD796"], false],
  ["como-colocar-bien-broca-portabrocas-sin-cabeceo", "taladros-percutores", "Por Qué Cabecea o Se Afloja la Broca en el Portabrocas y Solución", "por que se afloja la broca portabrocas", ["Röhm Supra SK 13 mm", "Bosch Expert HEX-9"], false],
  ["sistema-kickback-control-seguridad-muneca-taladro", "taladros-percutores", "Qué Es el KickBack Control en Taladros y Cómo Protege tu Muñeca", "que es kickback control taladro", ["Bosch GSB 18V-90 C", "Milwaukee M18 FUEL 2904-20"], false],

  // Cluster 6: Rotomartillos SDS e Impacto (17)
  ["taladro-percutor-vs-rotomartillo-sds-plus", "rotomartillos-impacto", "Taladro Percutor vs Rotomartillo SDS-Plus: Diferencias y Cuál Elegir", "taladro percutor vs rotomartillo", ["Bosch GBH 2-26 F", "Bosch GSB 18V-55"], true],
  ["diferencia-sds-plus-vs-sds-max-vs-cilindrico", "rotomartillos-impacto", "SDS-Plus vs SDS-Max vs Vástago Cilíndrico: Medidas y Compatibilidad", "diferencia sds plus vs sds max", ["Bosch Expert SDS-Plus-7X", "Bosch Expert SDS-Max-8X"], true],
  ["atornillador-impacto-vs-taladro-atornillador", "rotomartillos-impacto", "Atornillador de Impacto vs Taladro Atornillador: Cuándo Necesitas Ambos", "atornillador de impacto vs taladro", ["DeWalt DCF850", "DeWalt DCD796"], true],
  ["que-son-los-julios-energia-impacto-rotomartillo", "rotomartillos-impacto", "Qué Son los Julios (J) en un Rotomartillo y Cuántos Necesitas", "que son los julios en un rotomartillo", ["Bosch GBH 2-28 F", "Makita HR2470"], false],
  ["como-poner-quitar-broca-sds-plus-y-engrasar-vastago", "rotomartillos-impacto", "Cómo Colocar Brocas SDS-Plus y Por Qué Debes Engrasar el Vástago", "como poner broca sds plus engrasar", ["Bosch Grasa SDS", "Bosch GBH 2-26 F"], false],
  ["como-usar-rotomartillo-modo-cincelador-picar-azulejos", "rotomartillos-impacto", "Cómo Picar Azulejos y Rozas con un Rotomartillo en Modo Cincelador", "picar azulejos con rotomartillo cincelador", ["Bosch GBH 2-28 F", "Makita HR2630"], false],
  ["puedo-taladrar-madera-metal-con-rotomartillo-sds", "rotomartillos-impacto", "¿Se Puede Taladrar Madera y Metal con un Rotomartillo SDS-Plus?", "taladrar madera metal con rotomartillo sds", ["Bosch GBH 2-26 F", "Bosch Adaptador SDS-Plus"], false],
  ["atornillador-impacto-vs-llave-impacto-diferencia", "rotomartillos-impacto", "Atornillador de Impacto (1/4\") vs Llave de Impacto (1/2\"): Diferencias", "atornillador de impacto vs llave de impacto", ["Bosch GDX 18V-200 Freak", "DeWalt DCF850"], false],
  ["puedo-perforar-pared-con-atornillador-impacto", "rotomartillos-impacto", "¿Sirve un Atornillador de Impacto para Taladrar Pared o Metal?", "taladrar con atornillador de impacto", ["Milwaukee Shockwave Red Hex", "Bosch Expert HEX-9"], false],
  ["mantenimiento-rotomartillo-sds-grasa-escobillas", "rotomartillos-impacto", "Mantenimiento Preventivo de un Rotomartillo SDS-Plus para Obra", "mantenimiento rotomartillo sds plus", ["Bosch GBH 2-26 F", "Makita HR2470"], false],
  ["diferencia-embrague-seguridad-rotomartillo-atasco", "rotomartillos-impacto", "Cómo Funciona el Embrague de Seguridad en Rotomartillos al Atasco", "embrague seguridad rotomartillo sds", ["Bosch GBH 2-28 F", "DeWalt DCH273"], false],
  ["que-cinceles-sds-plus-usar-puntero-plano-pala", "rotomartillos-impacto", "Cincel Puntero, Plano o Pala para Azulejos SDS-Plus: Guía de Uso", "tipos de cinceles sds plus", ["Bosch Cincel Pala Azulejos SDS-Plus", "Makita HR2470"], false],
  ["cuando-compensan-rotomartillos-bateria-frente-cable", "rotomartillos-impacto", "Rotomartillo a Batería vs Con Cable: Autonomía Real en Perforaciones", "rotomartillo bateria vs cable", ["DeWalt DCH273", "Bosch GBH 2-26 F"], false],
  ["como-quitar-rueda-coche-con-llave-impacto-par", "rotomartillos-impacto", "Cuántos Nm Necesita una Llave de Impacto para Tuercas de Coche", "cuantos nm llave de impacto ruedas coche", ["DeWalt DCF891", "Einhell Impaxxo 18/400"], false],
  ["que-puntas-atornillar-no-se-parten-con-impacto", "rotomartillos-impacto", "Por Qué Se Rompen las Puntas Normales en Atornilladores de Impacto", "puntas para atornillador de impacto", ["Milwaukee Shockwave Impact Duty", "DeWalt Impact Torsion"], false],
  ["adaptador-sds-plus-a-portabrocas-cuando-conviene", "rotomartillos-impacto", "Adaptador SDS-Plus a Portabrocas Normal: Limitaciones y Riesgos", "adaptador sds plus a portabrocas normal", ["Bosch Adaptador SDS-Plus", "Bosch GBH 2-26 F"], false],
  ["sistema-antivibracion-rotomartillo-por-que-importa", "rotomartillos-impacto", "Control de Vibración en Rotomartillos: Salud y Rendimiento Continuo", "sistema antivibracion rotomartillo", ["Bosch GBH 2-28 F", "DeWalt DCH273"], false],

  // Cluster 7: Tacos, Anclajes y Equivalencias (18)
  ["tabla-equivalencias-broca-taco-tornillo-medidas", "tacos-fijaciones-pared", "Tabla Maestra de Equivalencias: Qué Broca, Taco y Tornillo Usar", "tabla equivalencias broca taco tornillo", ["Fischer DuoPower Box", "Bosch CYL-9 MultiConstruction"], true],
  ["conversion-brocas-pulgadas-a-milimetros-tabla", "tacos-fijaciones-pared", "Conversión de Brocas en Pulgadas a Milímetros (1/8\" a 1/2\")", "tabla brocas pulgadas a milimetros", ["DeWalt ToughCase DT71569", "Bosch X-Line Titanium"], true],
  ["como-colgar-tv-muebles-pladur-tablaroca", "tacos-fijaciones-pared", "Cómo Colgar una TV o Mueble Pesado en Pladur / Tablaroca Seguro", "como colgar tv en pladur tablaroca", ["Fischer DuoTec 10", "Toggler SnapToggle"], true],
  ["como-arreglar-agujero-pared-demasiado-grande-taco", "tacos-fijaciones-pared", "Cómo Arreglar un Agujero en la Pared que Quedó Grande para el Taco", "arreglar agujero pared grande para taco", ["Fischer DuoPower", "Fischer Taco Químico FIS VL"], false],
  ["que-taco-broca-usar-colgar-termo-electrico-calentador", "tacos-fijaciones-pared", "Qué Taco y Broca Usar para Colgar un Termo Eléctrico o Calentador", "taco y broca para colgar termo electrico", ["Fischer FIS VL Taco Químico", "Fischer DuoPower 10x80"], false],
  ["como-colgar-muebles-altos-cocina-pared-hueca", "tacos-fijaciones-pared", "Cómo Colgar Muebles Altos de Cocina en Ladrillo Hueco o Pladur", "colgar muebles altos cocina ladrillo hueco", ["Fischer FIS VL + Tamiz", "Fischer DuoPower 8x65"], false],
  ["como-instalar-taco-quimico-paso-a-paso-tamiz", "tacos-fijaciones-pared", "Cómo Aplicar Taco Químico con y sin Tamiz Paso a Paso", "como poner taco quimico paso a paso", ["Fischer FIS VL 300 T", "Fischer Tamiz FIS H"], false],
  ["como-colgar-aire-acondicionado-split-pared", "tacos-fijaciones-pared", "Qué Broca y Anclajes Usar para Unidad Interior y Exterior de Split", "tacos para colgar aire acondicionado split", ["Fischer DuoPower 8x40", "Fischer FAZ II"], false],
  ["como-colgar-saco-boxeo-hamaca-columpio-techo", "tacos-fijaciones-pared", "Cómo Anclar una Hamaca, TRX o Saco de Boxeo al Techo sin Riesgos", "como anclar saco boxeo hamaca techo", ["Fischer FIS VL", "Fischer FAZ II Plus"], false],
  ["como-colgar-toldo-en-fachada-ladrillo-hormigon", "tacos-fijaciones-pared", "Qué Anclajes y Taco Químico Usar para Instalar un Toldo en Fachada", "anclajes para instalar toldo fachada", ["Fischer FIS VL 300 T", "Bosch SDS-Plus-7X"], false],
  ["como-colgar-barras-cortina-estores-techo-pared", "tacos-fijaciones-pared", "Qué Broca y Taco Usar para Barras de Cortina y Estores en Yeso", "broca y taco para barras de cortina", ["Fischer DuoPower 6x30", "Fischer DuoBlade"], false],
  ["como-colgar-bicicleta-pared-garaje-soporte", "tacos-fijaciones-pared", "Cómo Instalar un Soporte de Bicicleta en Pared de Ladrillo o Pladur", "colgar bicicleta pared tacos broca", ["Fischer DuoPower 8x40", "Fischer DuoTec 10"], false],
  ["como-instalar-lampara-ventilador-techo-escayola-pladur", "tacos-fijaciones-pared", "Cómo Colgar un Ventilador de Techo en Pladur, Escayola o Bovedilla", "colgar ventilador techo pladur escayola", ["Fischer DuoTec 10", "Toggler SnapToggle"], false],
  ["como-anclar-pergola-tarima-exterior-solera-hormigon", "tacos-fijaciones-pared", "Cómo Anclar una Pérgola o Barandilla a una Solera de Hormigón", "anclar pergola solera hormigon pernos", ["Fischer FAZ II Plus", "Bosch GBH 2-26 F"], false],
  ["por-que-gira-taco-dentro-pared-y-como-sacarlo", "tacos-fijaciones-pared", "Por Qué Gira el Taco Dentro de la Pared y Cómo Sacarlo Limpiamente", "por que gira taco en la pared como sacarlo", ["Fischer DuoPower", "Bosch CYL-9 MultiConstruction"], false],
  ["como-elegir-largo-correcto-tornillo-para-cada-taco", "tacos-fijaciones-pared", "Fórmula Exacta para Calcular el Largo del Tornillo Según el Taco", "largo correcto tornillo segun taco", ["Fischer DuoPower Box", "Fischer SX Plus"], false],
  ["taco-nylon-vs-taco-plastico-barato-diferencia-carga", "tacos-fijaciones-pared", "Taco de Nylon (Poliamida) vs Taco de Plástico Barato: Carga Real", "taco nylon vs taco plastico diferencia", ["Fischer DuoPower", "Fischer SX Plus"], false],
  ["como-fijar-objetos-en-pared-con-aislamiento-sate", "tacos-fijaciones-pared", "Cómo Taladrar y Colgar Peso en Fachada con Aislamiento SATE", "como colgar peso en fachada sate", ["Fischer FID / Thermax", "Fischer DuoPower"], false],

  // Cluster 8: Detectores, Soportes y Mantenimiento (17)
  ["como-detectar-tuberias-cables-antes-taladrar-pared", "guias-detectores-accesorios", "Cómo Detectar Cables Eléctricos y Tuberías Antes de Taladrar", "como detectar cables y tuberias antes de taladrar", ["Bosch GMS 120-27", "Bosch Truvo"], true],
  ["como-taladrar-recto-90-grados-sin-soporte", "guias-detectores-accesorios", "Cómo Taladrar Completamente Recto a 90° (Con y Sin Soporte)", "como taladrar recto 90 grados", ["Wolfcraft Accumobil 4685000", "Wolfcraft Tecmobil 4522000"], true],
  ["como-afilar-brocas-metal-en-casa-paso-a-paso", "guias-detectores-accesorios", "Cómo Afilar Brocas de Metal Desafiladas en Casa (Ángulo y Técnica)", "como afilar brocas de metal", ["Drill Doctor 750X", "Bosch S41"], true],
  ["zonas-de-instalacion-electrica-fontaneria-pared", "guias-detectores-accesorios", "Zonas de Trazado de Cables y Tuberías: Dónde NO Taladrar Nunca", "donde pasan cables y tuberias en pared", ["Bosch GMS 120-27", "Bosch Truvo"], false],
  ["como-taladrar-sin-ensuciar-ni-soltar-polvo-en-casa", "guias-detectores-accesorios", "7 Métodos Reales para Taladrar en Casa sin Soltar Polvo en el Suelo", "como taladrar sin soltar polvo", ["Bosch GDE 68", "Kärcher DDC 50"], false],
  ["que-hacer-si-perforas-tuberia-agua-o-cable-electrico", "guias-detectores-accesorios", "Qué Hacer al Instante si Perforas una Tubería de Agua o un Cable", "que hacer si perforas tuberia o cable", ["Bosch GMS 120-27", "Bosch D-tect 120"], false],
  ["como-medir-diametro-broca-sin-calibre-pie-de-rey", "guias-detectores-accesorios", "Cómo Saber el Diámetro de una Broca Borrada sin Pie de Rey", "como medir diametro broca borrada", ["Wolfcraft Galga Medidora", "Bosch X-Line Titanium"], false],
  ["como-organizar-conservar-brocas-sin-oxido-taller", "guias-detectores-accesorios", "Cómo Limpiar, Lubricar y Guardar Brocas para Evitar el Óxido", "como evitar oxido en brocas", ["WD-40 Specialist", "DeWalt ToughCase"], false],
  ["equipo-proteccion-epi-obligatorio-al-taladrar", "guias-detectores-accesorios", "Seguridad al Taladrar: Gafas, Mascarilla FFP2 y Guantes (Cuándo NO)", "seguridad epi al taladrar guantes", ["Bosch GDE 68", "Bosch GMS 120-27"], false],
  ["como-calibrar-detector-pared-para-evitar-falsos-positivos", "guias-detectores-accesorios", "Cómo Calibrar un Detector de Pared y Evitar Falsas Lecturas", "como calibrar detector de cables pared", ["Bosch GMS 120-27", "Bosch D-tect 120"], false],
  ["cuando-tirar-broca-desgastada-senales-claras", "guias-detectores-accesorios", "5 Señales Claras de que tu Broca Está Gastada y Puede Romper la Pieza", "cuando cambiar una broca gastada", ["Drill Doctor 750X", "Bosch PointTeQ"], false],
  ["como-marcar-nivelar-varios-agujeros-en-linea-pared", "guias-detectores-accesorios", "Cómo Marcar Varios Agujeros Nivelados en Pared con Precisión Milimétrica", "como nivelar varios agujeros pared", ["Bosch Quigo Nivel Láser", "Wolfcraft Accumobil"], false],
  ["soporte-vertical-portatil-vs-taladro-columna", "guias-detectores-accesorios", "Soporte Vertical para Taladro vs Taladro de Columna: Cuál Conviene", "soporte vertical taladro vs taladro columna", ["Bosch PBD 40", "Wolfcraft Tecmobil 4522000"], false],
  ["como-instalar-estanteria-cremallera-guias-pared", "guias-detectores-accesorios", "Cómo Instalar Estanterías de Cremallera Niveladas y Resistentes", "instalar estanteria cremallera pared", ["Fischer DuoPower 6x30", "Bosch Truvo"], false],
  ["como-instalar-camara-seguridad-exterior-fachada", "guias-detectores-accesorios", "Qué Broca y Tacos Usar para Instalar Cámaras y Focos en Fachada", "instalar camara seguridad fachada broca tacos", ["Bosch CYL-5", "Fischer DuoPower 6x30"], false],
  ["como-quitar-oxido-mandril-brocas-antiguas", "guias-detectores-accesorios", "Cómo Recuperar Brocas y Portabrocas Oxidados sin Dañar el Filo", "como quitar oxido brocas y portabrocas", ["WD-40 Specialist", "Drill Doctor 500X"], false],
  ["errores-mas-comunes-al-taladrar-principiantes", "guias-detectores-accesorios", "Los 10 Errores Más Comunes al Taladrar en Casa y Cómo Evitarlos", "errores comunes al taladrar", ["Bosch GSB 18V-55", "Bosch Expert CYL-9 MultiConstruction"], false],
];

function addDays(isoDate, days) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

function trimMeta(str, maxLen = 154) {
  if (str.length <= maxLen) return str;
  const cut = str.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 100 ? cut.slice(0, lastSpace) : cut).replace(/[,:;.\s-]+$/, "") + ".";
}

function makeMetaDescription(type, subtype, title, brands) {
  const brandStr = brands.slice(0, 3).join(", ");
  if (type === "transactional") {
    if (subtype === "single-product") {
      return trimMeta(`Análisis técnico de ${brands[0]}: especificaciones, rendimiento en obra, pros, contras y comparativa frente a ${brands[1] || "rivales"} en Amazon.`);
    }
    if (subtype === "vs-comparison") {
      return trimMeta(`Comparativa directa ${brands[0]} vs ${brands[1]}: tabla técnica, durabilidad, potencia real y veredicto claro para elegir bien en Amazon.`);
    }
    if (subtype === "brand") {
      return trimMeta(`Guía del catálogo real: comparamos ${brandStr} por gama, usos y relación calidad-precio para comprar en Amazon España y Latinoamérica.`);
    }
    if (subtype === "top-ranking") {
      return trimMeta(`Ranking actualizado con comparativa de ${brandStr}: tabla técnica, pros, contras y cuál comprar en Amazon España y Latinoamérica.`);
    }
    return trimMeta(`Selección experta de ${title.toLowerCase()}: analizamos ${brandStr} con tabla comparativa, criterios técnicos y guía para Amazon.`);
  }
  return trimMeta(`Guía paso a paso: ${title.toLowerCase()}. Broca exacta, diámetro, RPM, modo de percusión, errores a evitar y recomendaciones reales de taller.`);
}

function buildSearchIntent(type, subtype, kw) {
  if (type === "transactional") {
    const map = {
      "single-product": `Intención comercial específica de modelo: evaluar ${kw} con ficha técnica, pros/contras y alternativas en Amazon.`,
      "vs-comparison": `Intención comercial de decisión cara a cara: elegir entre los dos modelos de ${kw}.`,
      "top-ranking": `Intención comercial pilar: comparar y rankear los mejores productos reales de ${kw} en Amazon.`,
      "product-type": `Intención comercial de subcategoría: seleccionar los mejores modelos dentro de ${kw}.`,
      brand: `Intención comercial de marca: diferenciar gamas y modelos actuales de ${kw} en Amazon.`,
    };
    return map[subtype];
  }
  return `Intención informativa/educativa: resolver paso a paso ${kw} con datos de RPM, broca y taco.`;
}

function makeSecondaryKeywords(type, cluster, kw, brands) {
  const base = [kw];
  for (const b of brands.slice(0, 2)) {
    const clean = b.toLowerCase();
    if (!base.includes(clean)) base.push(clean);
  }
  const suffixMap = {
    "brocas-hormigon-pared": ["broca concreto", "taladrar pared"],
    "brocas-porcelanato-vidrio": ["perforar porcelanico", "sin percusion"],
    "brocas-metal-inoxidable": ["broca cobalto hss", "rpm metal"],
    "brocas-madera-coronas": ["carpinteria bricolaje", "corte limpio madera"],
    "taladros-percutores": ["taladro bateria 18v", "par apriete nm"],
    "rotomartillos-impacto": ["martillo perforador sds", "julios impacto"],
    "tacos-fijaciones-pared": ["tacos taquetes tarugos", "tabla broca taco"],
    "guias-detectores-accesorios": ["accesorios taladro", "perforacion precisa"],
  };
  return [...base.slice(1), ...(suffixMap[cluster] || [])].slice(0, 4);
}

// Build raw objects
const allTx = TX_SPECS.map(([slug, cluster, subtype, title, primaryKeyword, brands, day1Pref]) => {
  const requiresImage = Boolean(PHOTO_BRIEFS[slug]);
  return {
    slug,
    type: "transactional",
    transactionalSubtype: subtype,
    cluster,
    title,
    primaryKeyword,
    secondaryKeywords: makeSecondaryKeywords("transactional", cluster, primaryKeyword, brands),
    searchIntentSummary: buildSearchIntent("transactional", subtype, primaryKeyword),
    metaDescription: makeMetaDescription("transactional", subtype, title, brands).slice(0, 155),
    amazonBrandsModels: brands,
    targetWords: "1200-1800",
    minWords: 1100,
    requiresImage,
    uniqueVisualBrief: PHOTO_BRIEFS[slug] || null,
    _day1Pref: Boolean(day1Pref || requiresImage),
  };
});

const allInfo = INFO_SPECS.map(([slug, cluster, title, primaryKeyword, brands, day1Pref]) => ({
  slug,
  type: "informational",
  transactionalSubtype: null,
  cluster,
  title,
  primaryKeyword,
  secondaryKeywords: makeSecondaryKeywords("informational", cluster, primaryKeyword, brands),
  searchIntentSummary: buildSearchIntent("informational", null, primaryKeyword),
  metaDescription: makeMetaDescription("informational", null, title, brands).slice(0, 155),
  amazonBrandsModels: brands,
  targetWords: "900-1300",
  minWords: 850,
  requiresImage: false,
  uniqueVisualBrief: null,
  _day1Pref: Boolean(day1Pref),
}));

if (allTx.length !== 160) throw new Error(`Expected 160 TX, got ${allTx.length}`);
if (allInfo.length !== 140) throw new Error(`Expected 140 INFO, got ${allInfo.length}`);
const photoCount = allTx.filter((x) => x.requiresImage).length;
if (photoCount !== 20) throw new Error(`Expected 20 photos, got ${photoCount}`);

// 1) Select exact 60 Day-1 Indexed items:
//    - All 20 photo TX
//    - 16 additional key TX (total 36 TX indexed)
//    - 24 key INFO (3 per cluster across all 8 clusters!)
//    Ensuring 7-8 active articles per cluster on Day 1
const CLUSTERS = [
  "brocas-hormigon-pared",
  "brocas-porcelanato-vidrio",
  "brocas-metal-inoxidable",
  "brocas-madera-coronas",
  "taladros-percutores",
  "rotomartillos-impacto",
  "tacos-fijaciones-pared",
  "guias-detectores-accesorios",
];

const indexedSet = new Set();
const clusterIndexedCount = Object.fromEntries(CLUSTERS.map((c) => [c, 0]));

// First add all 20 photo TX
for (const tx of allTx) {
  if (tx.requiresImage) {
    indexedSet.add(tx.slug);
    clusterIndexedCount[tx.cluster]++;
  }
}

// Add 3 INFO per cluster = 24 INFO
for (const cl of CLUSTERS) {
  const clusterInfos = allInfo.filter((x) => x.cluster === cl);
  const picked = [
    ...clusterInfos.filter((x) => x._day1Pref),
    ...clusterInfos.filter((x) => !x._day1Pref),
  ].slice(0, 3);
  for (const item of picked) {
    indexedSet.add(item.slug);
    clusterIndexedCount[cl]++;
  }
}

// Add 16 more TX prioritizing clusters with fewest active items so every cluster has 7 or 8 active on Day 1
let remainingTxToIndex = 36 - 20; // 16
while (remainingTxToIndex > 0) {
  const sortedClusters = [...CLUSTERS].sort((a, b) => clusterIndexedCount[a] - clusterIndexedCount[b]);
  let added = false;
  for (const cl of sortedClusters) {
    const cand =
      allTx.find((x) => x.cluster === cl && !indexedSet.has(x.slug) && x._day1Pref) ||
      allTx.find((x) => x.cluster === cl && !indexedSet.has(x.slug) && x.transactionalSubtype === "top-ranking") ||
      allTx.find((x) => x.cluster === cl && !indexedSet.has(x.slug) && x.transactionalSubtype === "brand") ||
      allTx.find((x) => x.cluster === cl && !indexedSet.has(x.slug));
    if (cand) {
      indexedSet.add(cand.slug);
      clusterIndexedCount[cl]++;
      remainingTxToIndex--;
      added = true;
      break;
    }
  }
  if (!added) break;
}

if (indexedSet.size !== 60) throw new Error(`Expected 60 indexed, got ${indexedSet.size}`);

// 2) Remaining 240 Vault items: 124 TX + 116 INFO
// Schedule 2 items/day for 120 days (2026-12-24 .. 2027-04-22) in Round-Robin across clusters,
// pairing 1 TX + 1 INFO from DIFFERENT clusters whenever possible!
const vaultTx = allTx.filter((x) => !indexedSet.has(x.slug));
const vaultInfo = allInfo.filter((x) => !indexedSet.has(x.slug));

// Sort each pool round-robin by cluster
function roundRobinByCluster(items) {
  const buckets = new Map(CLUSTERS.map((c) => [c, []]));
  for (const it of items) buckets.get(it.cluster).push(it);
  const out = [];
  let more = true;
  while (more) {
    more = false;
    for (const c of CLUSTERS) {
      const b = buckets.get(c);
      if (b.length > 0) {
        out.push(b.shift());
        more = true;
      }
    }
  }
  return out;
}

const rrTx = roundRobinByCluster(vaultTx);
const rrInfo = roundRobinByCluster(vaultInfo);

// Pair 120 days (2 items/day = 240 vault) choosing from the largest remaining cluster first
// so there are ZERO same-cluster collisions on any day!
const vaultScheduled = [];
const txPool = [...rrTx];
const infoPool = [...rrInfo];

function pickMostAbundant(pool, forbiddenCluster = null) {
  const counts = new Map();
  for (const x of pool) {
    if (x.cluster === forbiddenCluster) continue;
    counts.set(x.cluster, (counts.get(x.cluster) || 0) + 1);
  }
  let bestCluster = null;
  let bestCount = -1;
  for (const [cl, cnt] of counts.entries()) {
    if (cnt > bestCount) {
      bestCount = cnt;
      bestCluster = cl;
    }
  }
  const idx = bestCluster ? pool.findIndex((x) => x.cluster === bestCluster) : 0;
  return pool.splice(idx >= 0 ? idx : 0, 1)[0];
}

for (let dayIdx = 1; dayIdx <= 120; dayIdx++) {
  const dateStr = addDays(LAUNCH_DATE, dayIdx);
  const first = pickMostAbundant(txPool, null);
  if (!first) throw new Error(`Ran out of TX on day ${dayIdx}`);
  vaultScheduled.push({ ...first, seoStatus: "vault", releaseAt: dateStr });

  if (infoPool.length > 0) {
    const second = pickMostAbundant(infoPool, first.cluster);
    vaultScheduled.push({ ...second, seoStatus: "vault", releaseAt: dateStr });
  } else {
    const second = pickMostAbundant(txPool, first.cluster);
    vaultScheduled.push({ ...second, seoStatus: "vault", releaseAt: dateStr });
  }
}

if (vaultScheduled.length !== 240) throw new Error(`Expected 240 vault, got ${vaultScheduled.length}`);

// Assemble final ordered list:
// 1. 20 photo TX (Day-1)
// 2. 16 non-photo TX (Day-1)
// 3. 24 INFO (Day-1)
// 4. 240 Vault in chronological releaseAt order
const indexedItems = [
  ...allTx.filter((x) => indexedSet.has(x.slug) && x.requiresImage),
  ...allTx.filter((x) => indexedSet.has(x.slug) && !x.requiresImage),
  ...allInfo.filter((x) => indexedSet.has(x.slug)),
].map((x) => ({ ...x, seoStatus: "indexed", releaseAt: LAUNCH_DATE }));

const combined = [...indexedItems, ...vaultScheduled];

// Assign temporal-safe relatedClusterSlugs (ONLY linking to releaseAt <= own releaseAt)
const finalPlan = combined.map((item, idx) => {
  const sameClusterEligible = combined.filter(
    (other) => other.slug !== item.slug && other.cluster === item.cluster && other.releaseAt <= item.releaseAt
  );
  const sameClusterDay1 = sameClusterEligible.filter((o) => o.seoStatus === "indexed");
  const sameClusterOther = sameClusterEligible.filter((o) => o.seoStatus !== "indexed").reverse();
  const related = [];
  for (const cand of [...sameClusterDay1, ...sameClusterOther]) {
    if (!related.includes(cand.slug)) related.push(cand.slug);
    if (related.length >= 4) break;
  }
  const { _day1Pref, ...clean } = item;
  return {
    id: idx + 1,
    type: clean.type,
    transactionalSubtype: clean.transactionalSubtype,
    cluster: clean.cluster,
    slug: clean.slug,
    primaryKeyword: clean.primaryKeyword,
    secondaryKeywords: clean.secondaryKeywords,
    searchIntentSummary: clean.searchIntentSummary,
    title: clean.title,
    metaDescription: clean.metaDescription,
    relatedClusterSlugs: related,
    amazonBrandsModels: clean.amazonBrandsModels,
    targetWords: clean.targetWords,
    minWords: clean.minWords,
    requiresImage: clean.requiresImage,
    uniqueVisualBrief: clean.uniqueVisualBrief,
    seoStatus: clean.seoStatus,
    releaseAt: clean.releaseAt,
    status: "pending",
  };
});

fs.mkdirSync(path.dirname(PLAN_PATH), { recursive: true });
const lines = ["[", ...finalPlan.map((obj, i) => `  ${JSON.stringify(obj)}${i < finalPlan.length - 1 ? "," : ""}`), "]"];
fs.writeFileSync(PLAN_PATH, lines.join("\n") + "\n", "utf8");

console.log(`Generated ${PLAN_PATH} with ${finalPlan.length} items.`);
console.log("Day-1 indexed per cluster:", clusterIndexedCount);
