import Papa from "papaparse";
import { useEffect, useState } from "react";

/* ── Constants ─────────────────────────────────────────── */
export const HISTORY_START = "2024-12";
export const HISTORY_END = "2026-04";
export const PROJ_MONTHS = [
  "2026-05",
  "2026-06",
  "2026-07",
  "2026-08", // cierre verano
  "2026-09",
  "2026-10",
  "2026-11",
  "2026-12",
  "2027-01",
  "2027-02",
  "2027-03",
  "2027-04",
];
// Proyección un año: entrenamiento +35-45% plazas, fisio José full time +30-40%,
// nutrición en crecimiento, merch ~600€/mes, precio nuevos clientes +15%.
export const PROJ_VALUES = [
  13000, 14500, 13500, 0, 16000, 17500, 18500, 17500, 18500, 19500, 19500,
  20000,
];

const MESES_SHORT = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

/* ── Utils ─────────────────────────────────────────────── */
export function monthLabel(key) {
  const [y, m] = key.split("-");
  return `${MESES_SHORT[parseInt(m, 10) - 1]}-${y.slice(2)}`;
}

export function rangeMonths(from, to) {
  const months = [];
  let [y, m] = from.split("-").map(Number);
  const [ey, em] = to.split("-").map(Number);
  while (y < ey || (y === ey && m <= em)) {
    months.push(`${y}-${String(m).padStart(2, "0")}`);
    if (++m > 12) {
      m = 1;
      y++;
    }
  }
  return months;
}

export function fmt(n) {
  if (n == null || isNaN(n)) return "—";
  return (
    n.toLocaleString("es-ES", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }) + " €"
  );
}

export function fmtPct(n) {
  return (n >= 0 ? "+" : "") + n.toFixed(1) + "%";
}

/* ── CSV Parsers ───────────────────────────────────────── */

/**
 * Parse Spanish/European amount strings:
 *   "66,50 €"  → 66.50   |   "1.966,00" → 1966.00
 *   "2214,36"  → 2214.36 |   "4.1"      → 4.1
 */
function parseAmount(str) {
  if (!str) return 0;
  let s = str.replace(/[€\s]/g, "").trim();
  if (!s || s === "-") return 0;
  if (s.includes(",")) {
    // Comma is decimal separator → dots (if any) are thousands separators
    s = s.replace(/\./g, "").replace(",", ".");
  }
  const v = parseFloat(s);
  return isNaN(v) ? 0 : v;
}

/** "DD/MM/YYYY" or "DD/MM/YY" → "YYYY-MM" */
function parseVentaDate(str) {
  if (!str) return null;
  const parts = str.trim().split("/");
  if (parts.length < 3) return null;
  const y = parts[2].length === 2 ? "20" + parts[2] : parts[2];
  return `${y}-${parts[1].padStart(2, "0")}`;
}

/** "YYYY-MM-DD …" → "YYYY-MM" */
function parseGastoDate(str) {
  if (!str || str.length < 7) return null;
  return str.substring(0, 7);
}

function categorize(elemento) {
  if (!elemento) return null;
  const e = elemento.toLowerCase();
  if (e.includes("entrenamiento")) return "training";
  if (e.includes("fisio")) return "physio";
  if (e.includes("nutri")) return "nutrition";
  if (e.includes("camiseta")) return "shirts";
  return null;
}

/**
 * Process ventas rows.
 * Columns (0-indexed): 0=Cliente, 1=Elemento, 8=Venta (sale date), 12=Total
 *
 * The gym software emits multiple rows per sale (one per session slot).
 * We deduplicate by (cliente, elemento, venta-date) to count each payment once.
 */
function processVentas(rows, rev, clientsPerMonth) {
  const seen = new Set();
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 13) continue;

    const cliente = (row[0] || "").trim();
    const elemento = (row[1] || "").trim();
    const ventaStr = (row[8] || "").trim();
    const totalStr = (row[12] || "").trim();

    const key = `${cliente}|${elemento}|${ventaStr}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const amount = parseAmount(totalStr);
    if (amount <= 0) continue;

    const month = parseVentaDate(ventaStr);
    if (!month || !rev[month]) continue;

    const cat = categorize(elemento);
    if (!cat) continue;

    rev[month][cat] += amount;
    if (cliente) clientsPerMonth[month].add(cliente);
  }
}

/** Process gastos rows. Columns: 5=Fecha de factura, 9=Total */
function processGastos(rows, exp) {
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 10) continue;
    const dateStr = (row[5] || "").trim();
    const totalStr = (row[9] || "").trim();
    const amount = parseAmount(totalStr);
    if (amount <= 0) continue;
    const month = parseGastoDate(dateStr);
    if (!month) continue;
    exp[month] = (exp[month] || 0) + amount;
  }
}

/* ── Hook ──────────────────────────────────────────────── */
export function useBusinessData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const history = rangeMonths(HISTORY_START, HISTORY_END);
    const rev = {};
    const clientsPerMonth = {};
    history.forEach((m) => {
      rev[m] = { training: 0, physio: 0, nutrition: 0, shirts: 0 };
      clientsPerMonth[m] = new Set();
    });
    const exp = {};

    Promise.all([
      fetch("ventas-bloom-fitness.csv").then((r) => {
        if (!r.ok) throw new Error(r.statusText);
        return r.text();
      }),
      fetch("gastos-bloom-fitness.csv").then((r) => {
        if (!r.ok) throw new Error(r.statusText);
        return r.text();
      }),
    ])
      .then(([ventasText, gastosText]) => {
        const vData = Papa.parse(ventasText, {
          header: false,
          skipEmptyLines: true,
        }).data;
        const gData = Papa.parse(gastosText, {
          header: false,
          skipEmptyLines: true,
        }).data;

        processVentas(vData, rev, clientsPerMonth);
        processGastos(gData, exp);

        const totals = history.map(
          (m) =>
            rev[m].training + rev[m].physio + rev[m].nutrition + rev[m].shirts,
        );
        const totalAccum = totals.reduce((a, b) => a + b, 0);

        let lastIdx = totals.length - 1;
        while (lastIdx > 0 && totals[lastIdx] === 0) lastIdx--;
        const lastMonth = history[lastIdx];
        const lastTotal = totals[lastIdx];
        const prevTotal = lastIdx > 0 ? totals[lastIdx - 1] : 0;
        const growth =
          prevTotal > 0 ? ((lastTotal - prevTotal) / prevTotal) * 100 : 0;

        const bestIdx = totals.indexOf(Math.max(...totals));
        const cfMonths = rangeMonths("2026-01", HISTORY_END);
        const lastCfM = cfMonths.filter((m) => exp[m]).at(-1) ?? null;
        const lastNet = lastCfM
          ? totals[history.indexOf(lastCfM)] - exp[lastCfM]
          : null;

        setData({
          history,
          rev,
          exp,
          clientsPerMonth,
          totals,
          totalAccum,
          lastMonth,
          lastTotal,
          prevTotal,
          growth,
          bestMonth: history[bestIdx],
          bestValue: Math.max(...totals),
          cfMonths,
          lastCfM,
          lastNet,
          activeClients: clientsPerMonth[lastMonth]?.size ?? 0,
        });
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return { data, loading, error };
}
