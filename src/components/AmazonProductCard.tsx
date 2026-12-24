import type { ArticleProduct } from "@/lib/types";
import AmazonButton from "@/components/AmazonButton";

export default function AmazonProductCard({
  product,
  index,
}: {
  product: ArticleProduct;
  index?: number;
}) {
  return (
    <div className="workshop-card spot my-6 overflow-hidden p-5 sm:p-6" data-reveal="">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e4d8c8] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {typeof index === "number" && (
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#231c17] font-mono text-xs font-extrabold text-[#f59e0b]">
                {index + 1}
              </span>
            )}
            {product.badge && (
              <span className="rounded-full bg-[#fdebd8] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wide text-[#b44813]">
                {product.badge}
              </span>
            )}
            {product.priceRange && (
              <span className="rounded-full border border-[#e4d8c8] bg-[#faf7f2] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#5a4d43]">
                {product.priceRange}
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-xl font-black text-[#231c17]">
            {product.name}
          </h3>
          <p className="mt-1 text-sm font-semibold text-[#b44813]">
            Ideal para: {product.bestFor}
          </p>
        </div>

        <AmazonButton
          spec={{
            queryES: product.queryES,
            queryUS: product.queryUS,
            asinES: product.asinES,
            asinUS: product.asinUS,
          }}
          label="Ver en Amazon"
          showRegionToggle
        />
      </div>

      {(product.shankOrMount || product.materialScope || product.powerOrSpec) && (
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {product.shankOrMount && (
            <div className="rounded-xl border border-[#eee5d9] bg-[#faf7f2] px-3 py-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5a4d43]">
                Vástago / Anclaje
              </p>
              <p className="mt-0.5 text-xs font-bold text-[#231c17]">{product.shankOrMount}</p>
            </div>
          )}
          {product.materialScope && (
            <div className="rounded-xl border border-[#eee5d9] bg-[#faf7f2] px-3 py-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5a4d43]">
                Materiales / Aplicación
              </p>
              <p className="mt-0.5 text-xs font-bold text-[#231c17]">{product.materialScope}</p>
            </div>
          )}
          {product.powerOrSpec && (
            <div className="rounded-xl border border-[#eee5d9] bg-[#faf7f2] px-3 py-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5a4d43]">
                Par / Rendimiento
              </p>
              <p className="mt-0.5 text-xs font-bold text-[#231c17]">{product.powerOrSpec}</p>
            </div>
          )}
        </div>
      )}

      {product.analysis && (
        <p className="mt-4 text-sm leading-relaxed text-[#3a3028]">{product.analysis}</p>
      )}

      {product.keySpecs && product.keySpecs.length > 0 && (
        <div className="mt-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5a4d43]">
            Especificaciones técnicas verificadas
          </p>
          <ul className="mt-2 grid gap-1.5 text-xs text-[#3a3028] sm:grid-cols-2">
            {product.keySpecs.map((spec) => (
              <li key={spec} className="flex items-start gap-2">
                <span className="mt-0.5 text-[#d95d1e]">▪</span>
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            Puntos fuertes
          </p>
          <ul className="mt-2 space-y-1 text-xs text-emerald-950">
            {product.pros.map((p) => (
              <li key={p} className="flex items-start gap-1.5">
                <span className="font-bold text-emerald-600">+</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-rose-200/80 bg-rose-50/60 p-3.5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-rose-800">
            A tener en cuenta
          </p>
          <ul className="mt-2 space-y-1 text-xs text-rose-950">
            {product.cons.map((c) => (
              <li key={c} className="flex items-start gap-1.5">
                <span className="font-bold text-rose-600">−</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
