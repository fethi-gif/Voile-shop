"use client";

import { useId, useMemo, useState } from "react";
import { formatPrice } from "@/lib/utils";

export type SalesPoint = { key: string; label: string; revenueCents: number; orders: number };

const W = 720;
const H = 240;
const PAD = { top: 16, right: 8, bottom: 28, left: 52 };

/** Arrondit le maximum de l'axe à une valeur « propre » (1, 2, 2,5 ou 5 × 10ⁿ). */
function niceMax(v: number) {
  if (v <= 0) return 100;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / exp;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * exp;
}

const axisEuros = (euros: number) =>
  euros >= 10000 ? `${Math.round(euros / 1000)} k€` : `${new Intl.NumberFormat("fr-FR").format(euros)} €`;

/**
 * Histogramme du chiffre d'affaires (une seule série : pas de légende).
 * Survol / toucher : info-bulle ; bouton « Voir le tableau » pour l'accessibilité.
 */
export function SalesChart({ points }: { points: SalesPoint[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const titleId = useId();

  const { max, ticks, band, barW } = useMemo(() => {
    const maxEuros = niceMax(Math.max(...points.map((p) => p.revenueCents / 100), 0));
    const plotW = W - PAD.left - PAD.right;
    const band = plotW / Math.max(points.length, 1);
    return {
      max: maxEuros,
      ticks: [0, maxEuros / 4, maxEuros / 2, (maxEuros * 3) / 4, maxEuros],
      band,
      barW: Math.max(2, Math.min(24, band - 2)), // 24 px max, 2 px d'espace entre les barres
    };
  }, [points]);

  const plotH = H - PAD.top - PAD.bottom;
  const y = (euros: number) => PAD.top + plotH - (euros / max) * plotH;
  const labelEvery = Math.ceil(points.length / 8);
  const hovered = hover != null ? points[hover] : null;

  return (
    <div>
      <div className="mb-2 flex justify-end">
        <button type="button" onClick={() => setTable((t) => !t)} className="text-xs text-taupe underline underline-offset-4 hover:text-encre">
          {table ? "Voir le graphique" : "Voir le tableau"}
        </button>
      </div>

      {table ? (
        <div className="max-h-72 overflow-y-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-blanc text-xs text-taupe">
              <tr><th className="py-2">Période</th><th className="py-2 text-right">Ventes</th><th className="py-2 text-right">Chiffre d&apos;affaires</th></tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.key} className="border-t border-sable">
                  <td className="py-1.5">{p.label}</td>
                  <td className="py-1.5 text-right">{p.orders}</td>
                  <td className="py-1.5 text-right">{formatPrice(p.revenueCents / 100)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby={titleId} onMouseLeave={() => setHover(null)}>
            <title id={titleId}>Évolution du chiffre d&apos;affaires</title>
            {/* Grille et axe (discrets) */}
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#e9dccd" strokeWidth={1} />
                <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#6f625a">{axisEuros(t)}</text>
              </g>
            ))}
            {points.map((p, i) => {
              const euros = p.revenueCents / 100;
              const x = PAD.left + i * band + (band - barW) / 2;
              const top = y(euros);
              const h = PAD.top + plotH - top;
              const r = Math.min(4, barW / 2, h);
              return (
                <g key={p.key}>
                  {/* Zone de survol plus large que la barre */}
                  <rect
                    x={PAD.left + i * band}
                    y={PAD.top}
                    width={band}
                    height={plotH}
                    fill={hover === i ? "rgba(168,89,77,0.06)" : "transparent"}
                    onMouseEnter={() => setHover(i)}
                    onTouchStart={() => setHover(i)}
                  />
                  {h > 0 && (
                    // Barre : coins arrondis (4 px) en haut, carrée sur la ligne de base
                    <path
                      d={`M${x},${PAD.top + plotH} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${PAD.top + plotH} Z`}
                      fill="var(--color-graphique)"
                      opacity={hover == null || hover === i ? 1 : 0.55}
                      pointerEvents="none"
                    />
                  )}
                  {i % labelEvery === 0 && (
                    <text x={PAD.left + i * band + band / 2} y={H - 8} textAnchor="middle" fontSize={11} fill="#6f625a">{p.label}</text>
                  )}
                </g>
              );
            })}
          </svg>
          {hovered && (
            <div
              className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-xl border border-sable bg-blanc px-3 py-2 text-xs shadow-lg"
              style={{ left: `${((PAD.left + (hover! + 0.5) * band) / W) * 100}%` }}
              role="status"
            >
              <p className="font-medium">{hovered.label}</p>
              <p>{formatPrice(hovered.revenueCents / 100)} · {hovered.orders} vente{hovered.orders > 1 ? "s" : ""}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
