const MATRIX_ROWS = [
  {
    material: "Hormigón armado",
    bit: "SDS-Plus 4 Filos (Widia)",
    percussion: "SÍ (Con golpe)",
    rpm: "700 – 1.100",
    plug: "Broca = Taco (6 / 8 / 10 mm)",
    ref: "Bosch Expert SDS-Plus-7X",
  },
  {
    material: "Porcelanato / Gres duro",
    bit: "Carburo asimétrico / Diamante",
    percussion: "NO (Prohibida)",
    rpm: "400 – 650",
    plug: "Fischer DuoPower 6 o 8 mm",
    ref: "Bosch Expert HEX-9 HardCeramic",
  },
  {
    material: "Ladrillo hueco / Tabique",
    bit: "Multimaterial CYL-9 afilada",
    percussion: "NO (Sin golpe)",
    rpm: "600 – 900",
    plug: "DuoPower o taco químico + tamiz",
    ref: "Bosch CYL-9 MultiConstruction",
  },
  {
    material: "Pladur / Tablaroca / Drywall",
    bit: "Madera / HSS / Autoperforante",
    percussion: "NO (Rotación suave)",
    rpm: "800 – 1.200",
    plug: "DuoBlade (<15 kg) · DuoTec (>30 kg)",
    ref: "Fischer DuoTec 10 / SnapToggle",
  },
  {
    material: "Acero inoxidable",
    bit: "HSS-Co Cobalto 5% / 8% (135°)",
    percussion: "NO + Aceite corte",
    rpm: "300 – 600",
    plug: "Tornillo rosca chapa / remache",
    ref: "Bosch Pro HSS-Co / DeWalt DT4957",
  },
  {
    material: "Madera y Melamina",
    bit: "Brad-Point 3 puntas / Forstner",
    percussion: "NO (Mártir detrás)",
    rpm: "1.200 – 2.200",
    plug: "Tirafondo madera / tubillón",
    ref: "Bosch Brad-Point / Wolfcraft Forstner",
  },
];

export default function MaterialDrillMatrix() {
  return (
    <div id="matriz-materiales" className="scroll-mt-24" data-reveal="">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
            Chuleta Técnica de Taller
          </span>
          <h2 className="mt-2 font-display text-3xl font-black text-[#231c17] sm:text-4xl">
            Tabla maestra: broca, percusión, RPM y taco por material
          </h2>
          <p className="mt-2 text-sm text-[#5a4d43] sm:text-base">
            Guarda esta referencia rápida antes de apretar el gatillo: el 80 % de las roturas de
            azulejos y brocas quemadas ocurren por usar percusión o RPM incorrectas.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#e4d8c8] bg-white shadow-xs">
        <table className="w-full min-w-[720px] border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="bg-[#231c17] text-[#faf7f2]">
              <th className="px-4 py-3.5 font-display text-xs font-bold tracking-wide">Material</th>
              <th className="px-4 py-3.5 font-display text-xs font-bold tracking-wide">Broca Exacta</th>
              <th className="px-4 py-3.5 font-display text-xs font-bold tracking-wide">Percusión</th>
              <th className="px-4 py-3.5 font-display text-xs font-bold tracking-wide">RPM Ideales</th>
              <th className="px-4 py-3.5 font-display text-xs font-bold tracking-wide">Taco / Fijación</th>
              <th className="px-4 py-3.5 font-display text-xs font-bold tracking-wide">Referencia Top</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eee5d9]">
            {MATRIX_ROWS.map((row, idx) => (
              <tr key={row.material} className={idx % 2 === 0 ? "bg-white" : "bg-[#faf7f2]"}>
                <td className="px-4 py-3.5 font-bold text-[#231c17]">{row.material}</td>
                <td className="px-4 py-3.5 font-medium text-[#3a3028]">{row.bit}</td>
                <td className="px-4 py-3.5">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                      row.percussion.startsWith("SÍ")
                        ? "bg-amber-100 text-amber-900"
                        : "bg-rose-100 text-rose-900"
                    }`}
                  >
                    {row.percussion}
                  </span>
                </td>
                <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#5a4d43]">
                  {row.rpm}
                </td>
                <td className="px-4 py-3.5 text-[#3a3028]">{row.plug}</td>
                <td className="px-4 py-3.5 font-semibold text-[#b44813]">{row.ref}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
