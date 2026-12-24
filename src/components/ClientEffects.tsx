"use client";

import { useEffect } from "react";

/**
 * 60fps GPU scroll reveals ([data-reveal]), card radial spotlight (.spot),
 * and magnetic buttons ([data-magnetic]) inspired by prunex1.com.
 */
export default function ClientEffects() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.04 }
    );

    const scan = () => {
      document.querySelectorAll("[data-reveal]:not(.is-visible)").forEach((el) => io.observe(el));
    };
    scan();

    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    const finePointer =
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let activeMagnet: HTMLElement | null = null;

    const onPointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const spot = target?.closest?.(".spot") as HTMLElement | null;
      if (spot) {
        const rect = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        spot.style.setProperty("--my", `${e.clientY - rect.top}px`);
      }

      if (!finePointer) return;
      const mag = target?.closest?.("[data-magnetic]") as HTMLElement | null;
      if (activeMagnet && activeMagnet !== mag) {
        activeMagnet.style.transform = "";
        activeMagnet = null;
      }
      if (mag) {
        const rect = mag.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        mag.style.transform = `translate3d(${dx * 0.16}px, ${dy * 0.24}px, 0)`;
        activeMagnet = mag;
      }
    };

    const onPointerLeave = () => {
      if (activeMagnet) {
        activeMagnet.style.transform = "";
        activeMagnet = null;
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return null;
}
