import { faInstagram } from "@fortawesome/free-brands-svg-icons";
import { faGlobe } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import logoImg from "../logo.png";
import {
    CashFlowChart,
    ProjectionChart,
    RevenueChart,
    ServicesChart,
} from "./Charts";
import { fmt, fmtPct, monthLabel, useBusinessData } from "./useBusinessData";

/* ── Static data ───────────────────────────────────────── */
const TEAM = [
  {
    name: "Francisco Sáez",
    role: "Entrenador / Socio fundador",
    type: "Socio",
    badge: "b-blue",
    salary: "~1.490 €",
  },
  {
    name: "Daniel Valencia",
    role: "Entrenador / Socio fundador",
    type: "Socio",
    badge: "b-blue",
    salary: "~1.278 €",
  },
  {
    name: "José Sáez",
    role: "Fisioterapeuta / Socio fundador",
    type: "Socio",
    badge: "b-blue",
    salary: "~1.506 €",
  },
  {
    name: "Enzo Pérez",
    role: "Entrenador",
    type: "Empleado",
    badge: "b-green",
    salary: "~683 €",
  },
  {
    name: "Carolina García",
    role: "Limpiadora",
    type: "Empleado",
    badge: "b-green",
    salary: "~170 €",
  },
  {
    name: "Javier Sánchez",
    role: "Nutricionista",
    type: "Colaborador",
    badge: "b-amber",
    salary: "~292 €",
  },
];

const EXPANSION_POINTS = [
  {
    num: "01",
    title: "Capacidad actual al límite",
    desc: "La capacidad está al límite en entrenamiento y fisioterapia (80%-90%). No hay más plazas disponibles con la infraestructura actual — el crecimiento orgánico ha agotado la capacidad del centro.",
  },
  {
    num: "02",
    title: "+35 / 45% plazas de entrenamiento",
    desc: "Tras la ampliación con el segundo local, aumentamos las plazas en los grupos de entrenamiento. Se estima una capacidad adicional del 35% al 45%, trasladando la presión al nuevo espacio.",
  },
  {
    num: "03",
    title:
      "José (Fisioterapia) deja la otra clínica y se dedica full time a Bloom Fitness",
    desc: "Con el segundo local dedicado a fisioterapia y nutrición, José Sáez puede dedicarse a tiempo completo a Bloom Fitness. Proyección: +30% / +40% en ingresos de fisioterapia respecto al promedio actual.",
  },
  {
    num: "04",
    title: "+15% precio para nuevas altas",
    desc: "Precio actualizado para nuevas incorporaciones de entrenamiento y fisioterapia. Los clientes actuales de entrenamiento mantienen su tarifa. El incremento refleja la mejora de instalaciones y la demanda consolidada.",
  },
];

const TIMELINE_ITEMS = [
  {
    date: "Dic 2024",
    title: "Apertura",
    desc: "Fran empieza la marca Bloom Fitness como autónomo",
    status: "past",
  },
  {
    date: "Feb 2025",
    title: "Fisioterapia",
    desc: "Lanzamiento del servicio de fisioterapia",
    status: "past",
  },
  {
    date: "Dic 2025",
    title: "Nutrición",
    desc: "Lanzamiento del servicio de nutrición",
    status: "past",
  },
  {
    date: "Ene 2026",
    title: "Constitución SL",
    desc: "Se constituye Bloom Fitness SL",
    status: "past",
  },
  {
    date: "Abr 2026",
    title: "Camisetas",
    desc: "Lanzamiento camisetas",
    status: "active",
  },
  {
    date: "Sep 2026",
    title: "Apertura Nuevo Local",
    desc: "Apertura del segundo local de Bloom Fitness",
    status: "future",
  },
  {
    date: "Abr 2027",
    title: "Objetivo",
    desc: "~20.000 €/mes con plena expansión",
    status: "future",
  },
];

/* ── Sub-components ────────────────────────────────────── */
function KpiCard({ label, value, trend, trendDir, sub, highlight }) {
  return (
    <div className={`kpi-card${highlight ? " highlight" : ""}`}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {trend && <div className={`kpi-trend ${trendDir}`}>{trend}</div>}
      <div className="kpi-sub">{sub}</div>
    </div>
  );
}

function SectionHeader({ label, title, desc }) {
  return (
    <div className="section-header">
      <div className="section-label">{label}</div>
      <h2 className="section-title">{title}</h2>
      {desc && <p className="section-desc">{desc}</p>}
    </div>
  );
}

/* ── Main App ──────────────────────────────────────────── */
export default function App() {
  const { data, loading, error } = useBusinessData();

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        <p>Cargando datos desde CSV…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="loading">
        <div className="error-box">
          <div className="error-icon">⚠️</div>
          <strong className="error-title">Error al cargar los datos</strong>
          <p className="error-desc">
            Abre este proyecto con <strong>npm run dev</strong> (Vite). El{" "}
            <code>fetch()</code> no funciona con el protocolo{" "}
            <code>file://</code>.
          </p>
          <pre className="error-code">{error}</pre>
        </div>
      </div>
    );
  }

  const {
    history,
    rev,
    exp,
    totals,
    totalAccum,
    lastMonth,
    lastTotal,
    growth,
    bestMonth,
    bestValue,
    cfMonths,
    lastCfM,
    lastNet,
    activeClients,
  } = data;

  const kpis = [
    {
      label: "Ingresos acumulados",
      value: fmt(totalAccum),
      sub: `Desde apertura (${monthLabel("2024-12")})`,
      highlight: true,
    },
    {
      label: `Ingresos ${monthLabel(lastMonth)}`,
      value: fmt(lastTotal),
      trend: fmtPct(growth),
      trendDir: growth >= 0 ? "up" : "down",
      sub: "vs mes anterior",
    },
    {
      label: "Mejor mes",
      value: fmt(bestValue),
      sub: monthLabel(bestMonth),
    },
    {
      label: "Clientes activos",
      value: activeClients > 0 ? String(activeClients) : "—",
      sub: `Último mes con datos (${monthLabel(lastMonth)})`,
    },
    {
      label: "Servicios activos",
      value: "4",
      sub: "Entrenamiento · Fisio · Nutrición · Merch",
    },
  ];

  return (
    <>
      {/* ── Header ──────────────────────────────── */}
      <header>
        <div className="container">
          <div className="header-inner">
            <div className="logo">
              <img src={logoImg} alt="Bloom Fitness" className="logo-img" />
              <div>
                <div className="logo-name">Bloom Fitness</div>
                <div className="logo-sub">
                  Centro de Entrenamiento Personalizado · Mislata
                </div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 8,
              }}
            >
              <div className="header-badge">
                Informe de Inversión · Abril 2026
              </div>
              <div className="header-links">
                <a
                  href="https://bloomfitness.es/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="header-link-btn"
                >
                  <FontAwesomeIcon icon={faGlobe} /> bloomfitness.es
                </a>
                <a
                  href="https://www.instagram.com/bloomfitnessmislata/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="header-link-btn ig"
                >
                  <FontAwesomeIcon icon={faInstagram} /> @bloomfitnessmislata
                </a>
              </div>
            </div>
          </div>
          <div className="header-headline">
            <h2>
              Estado del Negocio &amp;
              <br />
              Oportunidad de Expansión
            </h2>
            <p>
              Análisis completo de ingresos, evolución y proyecciones de
              crecimiento para la ronda de financiación 2026 (Ampliación). Datos
              extraídos directamente del sistema de gestión.
            </p>
          </div>
        </div>
      </header>

      {/* ── Nav ─────────────────────────────────── */}
      <nav>
        <div className="container">
          <div className="nav-inner">
            <a href="#sobre">Sobre Bloom</a>
            <a href="#valoraciones">Valoraciones</a>
            <a href="#resumen">Resumen</a>
            <a href="#ingresos">Evolución Ingresos</a>
            <a href="#servicios">Por Servicio</a>
            <a href="#cashflow">Flujo de Caja</a>
            <a href="#hitos">Hitos</a>
            <a href="#expansion">Expansión</a>
          </div>
        </div>
      </nav>

      {/* ── About ───────────────────────────────── */}
      <section id="sobre">
        <div className="container">
          <SectionHeader
            label="Sobre Bloom Fitness"
            title="¿Qué es Bloom Fitness?"
          />
          <div className="about-card">
            <p className="about-text">
              Bloom Fitness Mislata es un centro de entrenamiento, fisioterapia
              y nutrición que se centra en la persona e individualizar cada caso
              concreto. Se busca una adherencia al mundo de la actividad física
              en un entorno agradable y familiar donde mejorar en cada sesión
              teniendo como principales parámetros de salud la fuerza y el
              sistema cardiovascular.
            </p>
          </div>
        </div>
      </section>

      {/* ── Reviews ─────────────────────────────── */}
      <section id="valoraciones">
        <div className="container">
          <SectionHeader
            label="Valoraciones"
            title="Lo que dicen nuestros clientes"
            desc="Reseñas reales de Google Maps y del sistema interno de gestión Timp."
          />
          <div className="reviews-grid">
            {/* Google Maps */}
            <div className="review-card review-google">
              <div className="review-source">
                <span className="review-source-icon">G</span>
                <span className="review-source-name">Google Maps</span>
              </div>
              <div className="review-stars">
                {"★".repeat(5)}
                <span className="review-score">5,0</span>
              </div>
              <div className="review-count">91 reseñas</div>
            </div>

            {/* Timp — Entrenamiento */}
            <div className="review-card">
              <div className="review-source">
                <span className="review-source-icon timp">T</span>
                <span className="review-source-name">Timp · Entrenamiento</span>
              </div>
              <div className="review-row">
                <div className="review-stars">
                  {"★".repeat(5)}
                  <span className="review-score">5,0</span>
                </div>
                <div className="review-count">116 reseñas</div>
              </div>
              <div className="review-row secondary">
                <div className="review-stars four">
                  {"★".repeat(4)}
                  {"☆"}
                  <span className="review-score">4,0</span>
                </div>
                <div className="review-count">4 reseñas</div>
              </div>
            </div>

            {/* Timp — Fisioterapia */}
            <div className="review-card">
              <div className="review-source">
                <span className="review-source-icon timp">T</span>
                <span className="review-source-name">Timp · Fisioterapia</span>
              </div>
              <div className="review-row">
                <div className="review-stars">
                  {"★".repeat(5)}
                  <span className="review-score">5,0</span>
                </div>
                <div className="review-count">15 reseñas</div>
              </div>
            </div>

            {/* Timp — Nutrición */}
            <div className="review-card">
              <div className="review-source">
                <span className="review-source-icon timp">T</span>
                <span className="review-source-name">Timp · Nutrición</span>
              </div>
              <div className="review-row">
                <div className="review-stars">
                  {"★".repeat(5)}
                  <span className="review-score">5,0</span>
                </div>
                <div className="review-count">2 reseñas</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── KPIs ────────────────────────────────── */}
      <section id="resumen">
        <div className="container">
          <SectionHeader
            label="Resumen Ejecutivo"
            title="Indicadores clave del negocio"
            desc="Métricas calculadas en tiempo real a partir de los datos de ventas y gastos"
          />
          <div className="kpi-grid">
            {kpis.map((k, i) => (
              <KpiCard key={i} {...k} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Revenue Chart ───────────────────────── */}
      <section id="ingresos">
        <div className="container">
          <SectionHeader
            label="Evolución de Ingresos"
            title="Crecimiento desde apertura"
            desc="Ingresos totales mensuales desde diciembre 2024. Las líneas verticales señalan los hitos clave del negocio."
          />
          <div className="chart-card">
            <div className="chart-wrap" style={{ height: 420 }}>
              <RevenueChart history={history} totals={totals} />
            </div>
          </div>
        </div>
      </section>

      {/* ── Services Chart ──────────────────────── */}
      <section id="servicios">
        <div className="container">
          <SectionHeader
            label="Desglose por Servicio"
            title="Composición de ingresos"
            desc="Distribución mensual de ingresos por línea de negocio: Entrenamiento, Fisioterapia, Nutrición y Merchandising."
          />
          <div className="chart-card">
            <div className="chart-wrap" style={{ height: 380 }}>
              <ServicesChart history={history} rev={rev} />
            </div>
          </div>
        </div>
      </section>

      {/* ── Cash Flow Chart ─────────────────────── */}
      <section id="cashflow">
        <div className="container">
          <SectionHeader
            label="Flujo de Caja"
            title="Ingresos, gastos y resultado neto"
            desc="Disponible desde enero 2026, primera fecha con registro completo de gastos en el sistema."
          />
          <div className="chart-card">
            <div className="chart-wrap" style={{ height: 360 }}>
              <CashFlowChart cfMonths={cfMonths} rev={rev} exp={exp} />
            </div>
          </div>
        </div>
      </section>

      {/* ── Timeline ────────────────────────────── */}
      <section id="hitos">
        <div className="container">
          <SectionHeader
            label="Cronología"
            title="Hitos del negocio"
            desc="Evolución desde la apertura hasta la expansión actual."
          />
          <div className="timeline">
            <div className="timeline-items">
              {TIMELINE_ITEMS.map((item, i) => (
                <div key={i} className={`tl-item ${item.status}`}>
                  <div className="tl-dot" />
                  <div className="tl-date">{item.date}</div>
                  <div className="tl-ttl">{item.title}</div>
                  <div className="tl-desc">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Expansion ───────────────────────────── */}
      <section id="expansion">
        <div className="container">
          <SectionHeader
            label="Oportunidad de Inversión"
            title="Plan de expansión 2026"
            desc="Palancas de crecimiento identificadas y proyección de ingresos con la financiación solicitada."
          />

          <div className="exp-points">
            {EXPANSION_POINTS.map((pt, i) => (
              <div key={i} className="exp-point">
                <div className="exp-point-num">{pt.num}</div>
                <div className="exp-point-body">
                  <strong>{pt.title}</strong>
                  <p>{pt.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Projection chart */}
          <div className="chart-card">
            <div className="chart-title">
              Proyección de ingresos — Mayo 2026 a Abril 2027
            </div>
            <div className="chart-sub">
              Histórico real (línea continua) + previsión a 12 meses con
              expansión (línea discontinua). Estimación basada en: +35–45%
              plazas entrenamiento, José fisio full time (+30–40%), nutrición en
              crecimiento y +15% precio nuevas altas. Objetivo: ~20.000 €/mes en
              Abr 2027.
            </div>
            <div className="chart-wrap" style={{ height: 360 }}>
              <ProjectionChart history={history} totals={totals} />
            </div>
          </div>

          {/* Team table */}
          <div className="team-wrap mt-32">
            <div className="team-head">
              <h3>Equipo Bloom Fitness</h3>
              <p>
                Estructura salarial actual · Socios fundadores: Francisco,
                Daniel, Juan y José
              </p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Profesional</th>
                  <th>Rol</th>
                  <th>Tipo</th>
                  <th>Retribución / mes</th>
                </tr>
              </thead>
              <tbody>
                {TEAM.map((member, i) => (
                  <tr key={i}>
                    <td>
                      <strong>{member.name}</strong>
                    </td>
                    <td>{member.role}</td>
                    <td>
                      <span className={`badge ${member.badge}`}>
                        {member.type}
                      </span>
                    </td>
                    <td>{member.salary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="partner-note">
              <strong>Nota para inversores:</strong> Los salarios de los socios
              fundadores (Francisco, Daniel y José) son flexibles y pueden
              reducirse temporalmente si las necesidades de solvencia del
              negocio así lo requieren durante la fase de expansión,
              garantizando la continuidad operativa del centro.
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────── */}
      <footer>
        <div className="container">
          <strong>Bloom Fitness SL</strong> · Mislata · Informe generado en
          abril 2026 · Datos extraídos directamente del sistema de gestión
          <br />
          <a
            href="https://bloomfitness.es/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "var(--accent)",
              textDecoration: "none",
              fontSize: 13,
              marginTop: 6,
              display: "inline-block",
            }}
          >
            🌐 bloomfitness.es
          </a>
        </div>
      </footer>
    </>
  );
}
