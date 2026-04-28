import {
    BarElement,
    CategoryScale,
    Chart as ChartJS,
    Filler,
    Legend,
    LinearScale,
    LineElement,
    PointElement,
    Tooltip,
} from "chart.js";
import AnnotationPlugin from "chartjs-plugin-annotation";
import { Bar, Chart, Line } from "react-chartjs-2";
import { monthLabel, PROJ_MONTHS, PROJ_VALUES } from "./useBusinessData";

/* ── Registration ──────────────────────────────────────── */
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
  Filler,
  AnnotationPlugin,
);
ChartJS.defaults.color = "#64748b";
ChartJS.defaults.borderColor = "#1e2235";
ChartJS.defaults.font.family =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
ChartJS.defaults.font.size = 12;

/* ── Shared style presets ──────────────────────────────── */
const TOOLTIP_BASE = {
  backgroundColor: "#16191f",
  borderColor: "#1e2235",
  borderWidth: 1,
  titleColor: "#e2e8f0",
  bodyColor: "#94a3b8",
  padding: 12,
  cornerRadius: 8,
};

const X_SCALE = {
  grid: { color: "rgba(30,34,53,0.6)" },
  ticks: { maxRotation: 45 },
};
const Y_SCALE = {
  grid: { color: "rgba(30,34,53,0.6)" },
  ticks: { callback: (v) => (v === 0 ? "0" : (v / 1000).toFixed(0) + "k €") },
  beginAtZero: true,
};

const fmtTip = (v) =>
  v != null
    ? v.toLocaleString("es-ES", { maximumFractionDigits: 0 }) + " €"
    : "";

/* ── Milestone annotations ─────────────────────────────── */
const MILESTONES = [
  { key: "2024-12", label: "Apertura", offset: 0 },
  { key: "2025-02", label: "Fisioterapia", offset: 0 },
  { key: "2025-12", label: "Nutrición", offset: 0 },
  { key: "2026-01", label: "Constitución SL", offset: 0 },
  { key: "2026-04", label: "Merch", offset: 0 },
];

function buildAnnotations(labels) {
  const anns = {};
  MILESTONES.forEach((m, i) => {
    const x = labels.indexOf(monthLabel(m.key));
    if (x < 0) return;
    anns[`ms${i}`] = {
      type: "line",
      xMin: x,
      xMax: x,
      borderColor: "rgba(0,201,167,0.35)",
      borderWidth: 1,
      borderDash: [4, 4],
      label: {
        display: true,
        content: m.label,
        position: "start",
        backgroundColor: "rgba(9,9,15,0.88)",
        color: "#00c9a7",
        font: { size: 10, weight: "600" },
        padding: { x: 6, y: 3 },
        yAdjust: m.offset * 30,
      },
    };
  });
  return anns;
}

/* ── Chart 1: Total Revenue ────────────────────────────── */
export function RevenueChart({ history, totals }) {
  const labels = history.map(monthLabel);
  return (
    <Line
      data={{
        labels,
        datasets: [
          {
            label: "Ingresos totales",
            data: totals,
            borderColor: "#00c9a7",
            backgroundColor: "rgba(0,201,167,0.12)",
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointBackgroundColor: "#00c9a7",
            pointBorderColor: "#09090f",
            pointBorderWidth: 2,
            pointHoverRadius: 6,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: "index" },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...TOOLTIP_BASE,
            callbacks: { label: (ctx) => ` ${fmtTip(ctx.raw)}` },
          },
          annotation: { annotations: buildAnnotations(labels) },
        },
        scales: { x: X_SCALE, y: Y_SCALE },
      }}
    />
  );
}

/* ── Chart 2: Stacked by Service ───────────────────────── */
export function ServicesChart({ history, rev }) {
  return (
    <Bar
      data={{
        labels: history.map(monthLabel),
        datasets: [
          {
            label: "Entrenamiento",
            data: history.map((m) => rev[m].training),
            backgroundColor: "rgba(59,130,246,0.82)",
            stack: "rev",
          },
          {
            label: "Fisioterapia",
            data: history.map((m) => rev[m].physio),
            backgroundColor: "rgba(168,85,247,0.82)",
            stack: "rev",
          },
          {
            label: "Nutrición",
            data: history.map((m) => rev[m].nutrition),
            backgroundColor: "rgba(245,158,11,0.85)",
            stack: "rev",
          },
          {
            label: "Camisetas",
            data: history.map((m) => rev[m].shirts),
            backgroundColor: "rgba(236,72,153,0.82)",
            stack: "rev",
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: "index" },
        plugins: {
          legend: {
            position: "top",
            align: "start",
            labels: {
              usePointStyle: true,
              pointStyle: "rectRounded",
              padding: 18,
            },
          },
          tooltip: {
            ...TOOLTIP_BASE,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${fmtTip(ctx.raw)}`,
            },
          },
        },
        scales: {
          x: { ...X_SCALE, stacked: true },
          y: { ...Y_SCALE, stacked: true },
        },
      }}
    />
  );
}

/* ── Chart 3: Cash Flow (mixed bar + line) ─────────────── */
export function CashFlowChart({ cfMonths, rev, exp }) {
  const cfRev = cfMonths.map((m) =>
    rev[m]
      ? rev[m].training + rev[m].physio + rev[m].nutrition + rev[m].shirts
      : 0,
  );
  const cfExp = cfMonths.map((m) => exp[m] || 0);
  const cfNet = cfMonths.map((_, i) => cfRev[i] - cfExp[i]);

  return (
    <Chart
      type="bar"
      data={{
        labels: cfMonths.map(monthLabel),
        datasets: [
          {
            type: "bar",
            label: "Ingresos",
            data: cfRev,
            backgroundColor: "rgba(0,201,167,0.6)",
            borderRadius: 4,
            order: 2,
          },
          {
            type: "bar",
            label: "Gastos",
            data: cfExp,
            backgroundColor: "rgba(248,113,113,0.6)",
            borderRadius: 4,
            order: 2,
          },
          {
            type: "line",
            label: "Flujo Neto",
            data: cfNet,
            borderColor: "#818cf8",
            backgroundColor: "rgba(129,140,248,0.12)",
            fill: false,
            tension: 0.3,
            pointRadius: 6,
            pointBackgroundColor: "#818cf8",
            pointBorderColor: "#09090f",
            pointBorderWidth: 2,
            order: 1,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: "index" },
        plugins: {
          legend: {
            position: "top",
            align: "start",
            labels: {
              usePointStyle: true,
              pointStyle: "rectRounded",
              padding: 18,
            },
          },
          tooltip: {
            ...TOOLTIP_BASE,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${fmtTip(ctx.raw)}`,
            },
          },
        },
        scales: { x: X_SCALE, y: Y_SCALE },
      }}
    />
  );
}

/* ── Chart 4: Projection ───────────────────────────────── */
export function ProjectionChart({ history, totals }) {
  const allKeys = [...history, ...PROJ_MONTHS];
  const labels = allKeys.map(monthLabel);
  const nHist = history.length;

  const solidData = [...totals, ...PROJ_MONTHS.map(() => null)];
  const dashedData = [...history.map(() => null)];
  dashedData[nHist - 1] = totals[nHist - 1]; // connect at last real point
  const dashedFull = [...dashedData, ...PROJ_VALUES];

  return (
    <Line
      data={{
        labels,
        datasets: [
          {
            label: "Ingresos reales",
            data: solidData,
            borderColor: "#00c9a7",
            backgroundColor: "transparent",
            tension: 0.35,
            pointRadius: 3,
            pointBackgroundColor: "#00c9a7",
            pointBorderColor: "#09090f",
            pointBorderWidth: 1,
            spanGaps: false,
          },
          {
            label: "Proyección expansión",
            data: dashedFull,
            borderColor: "#00c9a7",
            borderDash: [6, 5],
            backgroundColor: "rgba(0,201,167,0.07)",
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointBackgroundColor: "transparent",
            pointBorderColor: "#00c9a7",
            pointBorderWidth: 2,
            spanGaps: false,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: "index" },
        plugins: {
          legend: {
            position: "top",
            align: "start",
            labels: { usePointStyle: true, pointStyle: "line", padding: 18 },
          },
          tooltip: {
            ...TOOLTIP_BASE,
            callbacks: {
              label: (ctx) =>
                ctx.raw != null
                  ? ` ${ctx.dataset.label}: ${fmtTip(ctx.raw)}`
                  : "",
            },
          },
          annotation: {
            annotations: {
              target: {
                type: "line",
                yMin: 20000,
                yMax: 20000,
                borderColor: "rgba(245,158,11,0.45)",
                borderWidth: 1,
                borderDash: [4, 4],
                label: {
                  display: true,
                  content: "Objetivo: 20.000 €/mes",
                  position: "end",
                  backgroundColor: "rgba(9,9,15,0.88)",
                  color: "#fbbf24",
                  font: { size: 11, weight: "600" },
                  padding: { x: 8, y: 4 },
                },
              },
            },
          },
        },
        scales: { x: X_SCALE, y: { ...Y_SCALE, max: 22000 } },
      }}
    />
  );
}
