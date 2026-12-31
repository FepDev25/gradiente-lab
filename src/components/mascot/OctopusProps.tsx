"use client";

import type { OctopusProp } from "@/lib/mascot";

export function MascotSparkle({
  x,
  y,
  size = 4.6,
  color = "var(--ink-primary)",
}: {
  x: number;
  y: number;
  size?: number;
  color?: string;
}) {
  const inner = size * 0.34;
  return (
    <g
      stroke={color}
      strokeWidth="1.45"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1={x} y1={y - size} x2={x} y2={y - inner} />
      <line x1={x} y1={y + inner} x2={x} y2={y + size} />
      <line x1={x - size} y1={y} x2={x - inner} y2={y} />
      <line x1={x + inner} y1={y} x2={x + size} y2={y} />
    </g>
  );
}

/**
 * Escenas literales y coloridas para módulos, laboratorios y secciones (x: 154..246, y: 24..122).
 */
export function OctopusPropGraphic({ prop }: { prop: OctopusProp }) {
  switch (prop) {
    /* ─── Fase 1 (10 props base) ─── */
    case "hill":
      return (
        <g aria-hidden="true">
          <path
            d="M152 118 C164 118 168 58 188 54 C208 50 214 96 226 106 C234 112 242 110 248 94 L248 122 L152 122 Z"
            fill="var(--data-ok-soft)"
          />
          <path
            d="M152 118 C164 118 168 58 188 54 C208 50 214 96 226 106 C234 112 242 110 248 94"
            fill="none"
            stroke="var(--data-ok)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <line
            x1="230"
            y1="109"
            x2="230"
            y2="86"
            stroke="var(--ink-primary)"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M230 86 L244 91 L230 96 Z"
            fill="var(--data-b-soft)"
            stroke="var(--data-b)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <g className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-5 motion-safe:group-hover:translate-y-7">
            <circle
              cx="196"
              cy="49"
              r="8.5"
              fill="var(--data-a)"
              stroke="var(--ink-primary)"
              strokeWidth="2"
            />
            <circle cx="193.5" cy="46.2" r="2.2" fill="var(--data-a-soft)" />
          </g>
          <MascotSparkle x={170} y={40} size={4.2} color="var(--data-b)" />
        </g>
      );

    case "pencil":
      return (
        <g aria-hidden="true">
          <circle cx="162" cy="104" r="4.2" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="1.8" />
          <circle cx="182" cy="88" r="4.2" fill="var(--data-ok-soft)" stroke="var(--data-ok)" strokeWidth="1.8" />
          <circle cx="202" cy="79" r="4.2" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="1.8" />
          <circle cx="222" cy="64" r="4.2" fill="var(--data-ok-soft)" stroke="var(--data-ok)" strokeWidth="1.8" />
          <circle cx="240" cy="56" r="4.2" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="1.8" />
          <path
            d="M154 110 C172 95 190 92 206 78 C220 66 232 62 246 53"
            fill="none"
            stroke="var(--data-a)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <g
            style={{ transformOrigin: "208px 75px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-2 motion-safe:group-hover:-translate-y-1.5 motion-safe:group-hover:rotate-[-6deg]"
          >
            <g transform="translate(212 64) rotate(-38)">
              <rect x="0" y="-6" width="34" height="12" rx="2" fill="var(--data-b-soft)" stroke="var(--ink-primary)" strokeWidth="1.9" />
              <rect x="28" y="-6" width="7" height="12" rx="1.5" fill="var(--data-err-soft)" stroke="var(--ink-primary)" strokeWidth="1.9" />
              <path d="M0 -6 L-12 0 L0 6 Z" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.9" strokeLinejoin="round" />
              <path d="M-8 -2 L-12 0 L-8 2 Z" fill="var(--ink-primary)" />
            </g>
          </g>
          <MascotSparkle x={170} y={50} size={4.2} color="var(--data-b)" />
        </g>
      );

    case "tree":
      return (
        <g
          aria-hidden="true"
          style={{ transformOrigin: "202px 120px" }}
          className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-[2.5deg]"
        >
          <ellipse cx="202" cy="121" rx="28" ry="4.5" fill="var(--data-ok-soft)" />
          <path d="M196 120 C197 104 197 92 197 81 L207 81 C207 92 207 104 208 120 Z" fill="var(--data-b-soft)" />
          <path d="M196 120 C197 105 197 93 197 82 M208 120 C207 105 207 93 207 82" stroke="var(--ink-primary)" strokeWidth="2.1" strokeLinecap="round" />
          <path
            d="M178 86 C163 86 158 70 169 61 C166 47 180 35 193 41 C199 28 219 29 224 44 C237 44 244 59 235 70 C244 79 237 91 224 89 C216 94 189 94 178 86 Z"
            fill="var(--data-ok-soft)"
            stroke="var(--data-ok)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M202 82 L202 64 M202 64 L188 55 M202 64 L216 55" stroke="var(--data-ok)" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="184" cy="52" r="5.5" fill="var(--data-b)" stroke="var(--ink-primary)" strokeWidth="1.7" />
          <circle cx="219" cy="53" r="5.2" fill="var(--data-a)" stroke="var(--ink-primary)" strokeWidth="1.7" />
          <circle cx="202" cy="42" r="4.5" fill="var(--data-b-soft)" stroke="var(--data-b)" strokeWidth="1.7" />
          <circle cx="178" cy="72" r="4" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="1.6" />
          <circle cx="224" cy="74" r="4.2" fill="var(--data-b)" stroke="var(--ink-primary)" strokeWidth="1.6" />
          <ellipse cx="244" cy="95" rx="4.2" ry="2.2" transform="rotate(-28 244 95)" fill="var(--data-ok)" />
          <MascotSparkle x={166} y={34} size={4.2} color="var(--data-ok)" />
        </g>
      );

    case "classifier":
      return (
        <g aria-hidden="true">
          <rect x="156" y="46" width="42" height="72" rx="10" fill="var(--data-a-soft)" fillOpacity="0.65" />
          <rect x="206" y="46" width="42" height="72" rx="10" fill="var(--data-b-soft)" fillOpacity="0.7" />
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1">
            <line x1="202" y1="120" x2="202" y2="30" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="4 4" />
            <path d="M202 30 L226 38 L202 46 Z" fill="var(--data-a)" stroke="var(--ink-primary)" strokeWidth="1.9" strokeLinejoin="round" />
          </g>
          <circle cx="170" cy="64" r="6.2" fill="var(--data-a)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          <circle cx="186" cy="84" r="5.6" fill="var(--data-a)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          <circle cx="171" cy="102" r="5.8" fill="var(--data-a)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          <circle cx="222" cy="62" r="6" fill="var(--data-b)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          <circle cx="236" cy="86" r="5.6" fill="var(--data-b)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          <circle cx="220" cy="102" r="5.8" fill="var(--data-b)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          <MascotSparkle x={169} y={36} size={4.2} color="var(--data-a)" />
        </g>
      );

    case "forest":
      return (
        <g aria-hidden="true" transform="translate(5, 0)">
          <ellipse cx="202" cy="120" rx="40" ry="5" fill="var(--data-ok-soft)" />
          <g
            style={{ transformOrigin: "174px 118px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-[-3deg]"
          >
            <line x1="174" y1="118" x2="174" y2="84" stroke="var(--ink-primary)" strokeWidth="2.1" strokeLinecap="round" />
            <circle cx="174" cy="75" r="14.5" fill="var(--data-b-soft)" stroke="var(--data-b)" strokeWidth="2.1" />
            <circle cx="169.5" cy="71" r="2.5" fill="var(--data-b)" />
            <circle cx="178.5" cy="79" r="2.1" fill="var(--data-b)" />
          </g>
          <g
            style={{ transformOrigin: "230px 118px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-[3deg]"
          >
            <line x1="230" y1="118" x2="230" y2="82" stroke="var(--ink-primary)" strokeWidth="2.1" strokeLinecap="round" />
            <circle cx="230" cy="72" r="14" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="2.1" />
            <circle cx="226" cy="68" r="2.3" fill="var(--data-a)" />
            <circle cx="234.5" cy="76" r="2.1" fill="var(--data-a)" />
          </g>
          <g
            style={{ transformOrigin: "202px 120px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1"
          >
            <line x1="202" y1="120" x2="202" y2="68" stroke="var(--ink-primary)" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M202 82 L195 75 M202 78 L209 71" stroke="var(--ink-primary)" strokeWidth="1.8" strokeLinecap="round" />
            <path
              d="M182 72 C173 68 175 51 187 49 C190 34 214 34 217 49 C229 51 231 68 222 72 C216 78 188 78 182 72 Z"
              fill="var(--data-ok-soft)"
              stroke="var(--data-ok)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="194" cy="56" r="3" fill="var(--data-ok)" />
            <circle cx="211" cy="52" r="2.8" fill="var(--data-b)" />
            <circle cx="204" cy="65" r="2.6" fill="var(--data-a)" />
          </g>
          <MascotSparkle x={166} y={38} size={4.2} color="var(--data-ok)" />
          <MascotSparkle x={238} y={38} size={3.8} color="var(--data-b)" />
        </g>
      );

    case "magnifier":
      return (
        <g aria-hidden="true">
          <circle cx="170" cy="54" r="14" fill="var(--data-a-soft)" fillOpacity="0.65" />
          <circle cx="166" cy="50" r="3.4" fill="var(--data-a)" />
          <circle cx="175" cy="57" r="3.2" fill="var(--data-a)" />
          <circle cx="166" cy="60" r="2.6" fill="var(--data-a)" />
          <circle cx="222" cy="54" r="15" fill="var(--data-b-soft)" fillOpacity="0.75" />
          <circle cx="217" cy="49" r="3.4" fill="var(--data-b)" />
          <circle cx="228" cy="52" r="3.1" fill="var(--data-b)" />
          <circle cx="221" cy="61" r="3" fill="var(--data-b)" />
          <circle cx="194" cy="100" r="14" fill="var(--data-ok-soft)" fillOpacity="0.75" />
          <circle cx="189" cy="96" r="3.4" fill="var(--data-ok)" />
          <circle cx="200" cy="99" r="3.1" fill="var(--data-ok)" />
          <circle cx="192" cy="106" r="2.8" fill="var(--data-ok)" />
          <g
            style={{ transformOrigin: "204px 72px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-x-1 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:rotate-[-6deg]"
          >
            <line x1="217" y1="85" x2="238" y2="108" stroke="var(--ink-primary)" strokeWidth="4.6" strokeLinecap="round" />
            <line x1="217" y1="85" x2="238" y2="108" stroke="var(--data-b)" strokeWidth="2" strokeLinecap="round" />
            <circle cx="202" cy="70" r="18" fill="var(--data-a-soft)" fillOpacity="0.45" stroke="var(--ink-primary)" strokeWidth="2.4" />
            <path d="M192 64 C194.5 59 200 57 205 58" stroke="var(--bg-surface)" strokeWidth="2.2" strokeLinecap="round" />
          </g>
          <MascotSparkle x={242} y={40} size={4.1} color="var(--data-a)" />
        </g>
      );

    case "neurons":
      return (
        <g aria-hidden="true">
          <g stroke="var(--ink-primary)" strokeWidth="1.9" strokeLinecap="round">
            <line x1="168" y1="54" x2="200" y2="72" />
            <line x1="168" y1="98" x2="200" y2="72" />
            <line x1="200" y1="72" x2="230" y2="48" />
            <line x1="200" y1="72" x2="230" y2="96" />
          </g>
          <circle cx="168" cy="54" r="9" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="2.1" />
          <circle cx="168" cy="54" r="3" fill="var(--data-a)" />
          <circle cx="168" cy="98" r="9" fill="var(--data-ok-soft)" stroke="var(--data-ok)" strokeWidth="2.1" />
          <circle cx="168" cy="98" r="3" fill="var(--data-ok)" />
          <g
            style={{ transformOrigin: "200px 72px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-105"
          >
            <circle cx="200" cy="72" r="14" fill="var(--data-b-soft)" stroke="var(--data-b)" strokeWidth="2.2" />
            <path d="M195 75 C195 70 198 67 200 67 C202 67 205 70 205 75 M197 78 L203 78" fill="none" stroke="var(--ink-primary)" strokeWidth="1.9" strokeLinecap="round" />
          </g>
          <circle cx="230" cy="48" r="10" fill="var(--data-err-soft)" stroke="var(--data-err)" strokeWidth="2.1" />
          <circle cx="230" cy="48" r="3.2" fill="var(--data-err)" />
          <circle cx="230" cy="96" r="10" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="2.1" />
          <circle cx="230" cy="96" r="3.2" fill="var(--data-a)" />
          <MascotSparkle x={200} y={40} size={4.4} color="var(--data-b)" />
          <MascotSparkle x={202} y={108} size={3.8} color="var(--data-err)" />
        </g>
      );

    case "layers":
      return (
        <g aria-hidden="true">
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-y-2">
            <polygon points="202,78 242,96 202,114 162,96" fill="var(--data-ok-soft)" stroke="var(--data-ok)" strokeWidth="2.1" strokeLinejoin="round" />
          </g>
          <polygon points="202,58 242,76 202,94 162,76" fill="var(--data-b-soft)" stroke="var(--data-b)" strokeWidth="2.1" strokeLinejoin="round" />
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-2.5">
            <polygon points="202,38 242,56 202,74 162,56" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="2.1" strokeLinejoin="round" />
            <circle cx="202" cy="56" r="4.2" fill="var(--data-a)" />
            <circle cx="186" cy="56" r="2.2" fill="var(--ink-primary)" />
            <circle cx="218" cy="56" r="2.2" fill="var(--ink-primary)" />
          </g>
          <MascotSparkle x={166} y={40} size={4.2} color="var(--data-a)" />
          <MascotSparkle x={238} y={36} size={4} color="var(--data-b)" />
        </g>
      );

    case "trophy":
      return (
        <g aria-hidden="true">
          <path d="M154 112 C164 112 164 98 176 98 C188 98 188 86 200 86 L246 86 L246 118 L154 118 Z" fill="var(--data-a-soft)" />
          <path d="M154 112 C164 112 164 98 176 98 C188 98 188 86 200 86 L246 86" fill="none" stroke="var(--data-a)" strokeWidth="2.2" strokeLinecap="round" />
          <g
            style={{ transformOrigin: "218px 80px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1.5 motion-safe:group-hover:rotate-[4deg]"
          >
            <path d="M206 47 C197 47 197 60 206 60 M230 47 C239 47 239 60 230 60" fill="none" stroke="var(--ink-primary)" strokeWidth="2" strokeLinecap="round" />
            <path d="M204 42 L232 42 L229 61 C228 67 224 70 218 70 C212 70 208 67 207 61 Z" fill="var(--data-b-soft)" stroke="var(--ink-primary)" strokeWidth="2" strokeLinejoin="round" />
            <path d="M218 70 L218 79 M209 80 L227 80" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="218" cy="54" r="3.4" fill="var(--data-b)" />
          </g>
          <MascotSparkle x={196} y={38} size={4.2} color="var(--data-b)" />
          <MascotSparkle x={241} y={36} size={3.8} color="var(--data-ok)" />
        </g>
      );

    case "referee":
      return (
        <g aria-hidden="true">
          <g
            style={{ transformOrigin: "174px 116px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-[-5deg]"
          >
            <line x1="174" y1="116" x2="174" y2="46" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M174 46 L199 57 L174 68 Z" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="182" cy="57" r="2.5" fill="var(--data-a)" />
          </g>
          <g
            style={{ transformOrigin: "234px 116px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-[5deg]"
          >
            <line x1="234" y1="116" x2="234" y2="46" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M234 46 L209 57 L234 68 Z" fill="var(--data-b-soft)" stroke="var(--data-b)" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="226" cy="57" r="2.5" fill="var(--data-b)" />
          </g>
          <MascotSparkle x={204} y={36} size={4.8} color="var(--data-b)" />
          <circle cx="204" cy="96" r="3.4" fill="var(--data-ok-soft)" stroke="var(--data-ok)" strokeWidth="1.6" />
        </g>
      );

    /* ─── Fase 2: Props de sección (3) ─── */
    case "compass":
      return (
        <g aria-hidden="true">
          {/* Mapa plegado en 3 paneles */}
          <path d="M158 56 L184 48 L184 106 L158 114 Z" fill="var(--data-a-soft)" stroke="var(--ink-primary)" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M184 48 L210 56 L210 114 L184 106 Z" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M210 56 L236 48 L236 106 L210 114 Z" fill="var(--data-ok-soft)" stroke="var(--ink-primary)" strokeWidth="1.9" strokeLinejoin="round" />
          {/* Caminito punteado */}
          <path d="M168 96 C176 80 192 88 202 74 C210 64 218 68 224 64" fill="none" stroke="var(--data-b)" strokeWidth="2" strokeLinecap="round" strokeDasharray="3.5 3.5" />
          <circle cx="168" cy="96" r="3.5" fill="var(--data-a)" stroke="var(--ink-primary)" strokeWidth="1.5" />
          <circle cx="196" cy="82" r="3.5" fill="var(--data-b)" stroke="var(--ink-primary)" strokeWidth="1.5" />
          {/* Banderita verde de meta */}
          <line x1="224" y1="68" x2="224" y2="54" stroke="var(--ink-primary)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M224 54 L234 58 L224 62 Z" fill="var(--data-ok)" stroke="var(--ink-primary)" strokeWidth="1.3" strokeLinejoin="round" />
          {/* Brújula flotante girando en hover */}
          <g
            style={{ transformOrigin: "230px 98px" }}
            className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-45"
          >
            <circle cx="230" cy="98" r="15" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="2.1" />
            <circle cx="230" cy="98" r="11" fill="var(--data-b-soft)" fillOpacity="0.6" />
            <path d="M230 87 L233.5 98 L230 109 L226.5 98 Z" fill="var(--data-a)" stroke="var(--ink-primary)" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M230 87 L233.5 98 L226.5 98 Z" fill="var(--data-err)" stroke="var(--ink-primary)" strokeWidth="1.2" strokeLinejoin="round" />
            <circle cx="230" cy="98" r="2" fill="var(--bg-surface)" />
          </g>
          <MascotSparkle x={170} y={38} size={4.2} color="var(--data-a)" />
        </g>
      );

    case "briefcase":
      return (
        <g aria-hidden="true">
          {/* Tarjeta de métrica asomando arriba */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-2.5">
            <rect x="176" y="34" width="48" height="40" rx="6" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.9" />
            <rect x="184" y="48" width="7" height="12" rx="1.5" fill="var(--data-a)" />
            <rect x="195" y="43" width="7" height="17" rx="1.5" fill="var(--data-b)" />
            <rect x="206" y="39" width="7" height="21" rx="1.5" fill="var(--data-ok)" />
          </g>
          {/* Asa y cuerpo del maletín */}
          <path d="M188 64 L188 58 C188 54 191 52 194 52 L206 52 C209 52 212 54 212 58 L212 64" fill="none" stroke="var(--ink-primary)" strokeWidth="2.1" strokeLinecap="round" />
          <rect x="162" y="64" width="76" height="50" rx="9" fill="var(--data-b-soft)" stroke="var(--ink-primary)" strokeWidth="2.2" />
          <path d="M162 82 Q200 94 238 82" fill="none" stroke="var(--ink-primary)" strokeWidth="1.9" />
          {/* Broche */}
          <rect x="194" y="81" width="12" height="9" rx="2.5" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          {/* Sello verde de verificación */}
          <circle cx="235" cy="64" r="10.5" fill="var(--data-ok-soft)" stroke="var(--data-ok)" strokeWidth="2" />
          <path d="M230.5 64 L233.6 67 L239.5 60.5" fill="none" stroke="var(--data-ok)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <MascotSparkle x={165} y={44} size={4.1} color="var(--data-b)" />
        </g>
      );

    case "book":
      return (
        <g aria-hidden="true">
          {/* Libro abierto */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1">
            {/* Página izquierda (celeste) */}
            <path d="M202 58 C188 50 172 50 160 55 L160 107 C172 102 188 102 202 110 Z" fill="var(--data-a-soft)" stroke="var(--ink-primary)" strokeWidth="2.1" strokeLinejoin="round" />
            {/* Página derecha (ámbar suave) */}
            <path d="M202 58 C216 50 232 50 244 55 L244 107 C232 102 216 102 202 110 Z" fill="var(--data-b-soft)" stroke="var(--ink-primary)" strokeWidth="2.1" strokeLinejoin="round" />
            {/* Lomo */}
            <line x1="202" y1="58" x2="202" y2="110" stroke="var(--ink-primary)" strokeWidth="2" />
            {/* Mini curva matemática izquierda */}
            <path d="M168 88 C174 88 176 68 184 68 C190 68 192 84 196 86" fill="none" stroke="var(--data-a)" strokeWidth="2.1" strokeLinecap="round" />
            {/* Renglones derecha */}
            <line x1="210" y1="70" x2="235" y2="67" stroke="var(--data-b)" strokeWidth="2.1" strokeLinecap="round" />
            <line x1="210" y1="81" x2="233" y2="78" stroke="var(--ink-primary)" strokeWidth="1.7" strokeLinecap="round" strokeOpacity="0.65" />
            <line x1="210" y1="91" x2="228" y2="89" stroke="var(--ink-primary)" strokeWidth="1.7" strokeLinecap="round" strokeOpacity="0.65" />
          </g>
          {/* Destellos de ideas saliendo de las páginas */}
          <MascotSparkle x={182} y={36} size={4.4} color="var(--data-a)" />
          <MascotSparkle x={222} y={34} size={4.2} color="var(--data-b)" />
          <circle cx="202" cy="40" r="2.8" fill="var(--data-ok)" />
        </g>
      );

    case "references":
      return (
        <g aria-hidden="true">
          {/* Ficha / paper científico detrás de los libros */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-2">
            <rect
              x="174"
              y="34"
              width="46"
              height="54"
              rx="5"
              fill="var(--bg-surface)"
              stroke="var(--ink-primary)"
              strokeWidth="2"
            />
            <rect
              x="181"
              y="42"
              width="14"
              height="5"
              rx="2"
              fill="var(--data-a)"
            />
            <line
              x1="181"
              y1="54"
              x2="213"
              y2="54"
              stroke="var(--ink-primary)"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeOpacity="0.65"
            />
            <line
              x1="181"
              y1="62"
              x2="209"
              y2="62"
              stroke="var(--ink-primary)"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeOpacity="0.5"
            />
            <line
              x1="181"
              y1="70"
              x2="203"
              y2="70"
              stroke="var(--ink-primary)"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeOpacity="0.5"
            />
          </g>

          {/* Libro inferior (azul cobalto) */}
          <rect
            x="160"
            y="98"
            width="76"
            height="19"
            rx="4.5"
            fill="var(--data-a-soft)"
            stroke="var(--ink-primary)"
            strokeWidth="2.1"
          />
          <rect
            x="160"
            y="98"
            width="15"
            height="19"
            rx="4.5"
            fill="var(--data-a)"
            stroke="var(--ink-primary)"
            strokeWidth="2.1"
          />
          <line
            x1="183"
            y1="107.5"
            x2="226"
            y2="107.5"
            stroke="var(--data-a)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />

          {/* Libro superior (ámbar) */}
          <rect
            x="168"
            y="80"
            width="66"
            height="18"
            rx="4.5"
            fill="var(--data-b-soft)"
            stroke="var(--ink-primary)"
            strokeWidth="2.1"
          />
          <rect
            x="168"
            y="80"
            width="14"
            height="18"
            rx="4.5"
            fill="var(--data-b)"
            stroke="var(--ink-primary)"
            strokeWidth="2.1"
          />
          <line
            x1="190"
            y1="89"
            x2="225"
            y2="89"
            stroke="var(--data-b)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />

          {/* Marcapáginas carmesí */}
          <path
            d="M214 98 L214 111 L218.5 107.5 L223 111 L223 98 Z"
            fill="var(--data-err)"
            stroke="var(--ink-primary)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />

          {/* Sello esmeralda de verificación */}
          <g
            style={{ transformOrigin: "224px 48px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:rotate-6"
          >
            <circle
              cx="224"
              cy="48"
              r="12"
              fill="var(--data-ok-soft)"
              stroke="var(--data-ok)"
              strokeWidth="2.1"
            />
            <path
              d="M218.8 48.2 L222.4 51.8 L229.4 44.6"
              fill="none"
              stroke="var(--data-ok)"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Destellos editoriales */}
          <MascotSparkle x={163} y={44} size={4.2} color="var(--data-a)" />
          <MascotSparkle x={242} y={70} size={3.9} color="var(--data-ok)" />
        </g>
      );

    /* ─── Fase 2: Diferenciación de laboratorios (15) ─── */
    case "axes":
      return (
        <g aria-hidden="true">
          {/* Cuadrícula de fondo muy suave */}
          <rect x="164" y="42" width="72" height="68" rx="8" fill="var(--data-a-soft)" fillOpacity="0.35" />
          {/* Ejes */}
          <path d="M168 42 L168 106 L236 106" fill="none" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M164 47 L168 41 L172 47 M231 102 L237 106 L231 110" fill="none" stroke="var(--ink-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Vector azul */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1">
            <line x1="168" y1="106" x2="208" y2="54" stroke="var(--data-a)" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M200 54 L209 53 L208 62" fill="none" stroke="var(--data-a)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {/* Vector ámbar */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-1.5">
            <line x1="168" y1="106" x2="226" y2="78" stroke="var(--data-b)" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M219 75 L227 77.5 L223 85" fill="none" stroke="var(--data-b)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <circle cx="168" cy="106" r="3.4" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="2" />
          <MascotSparkle x={232} y={44} size={4.2} color="var(--data-a)" />
        </g>
      );

    case "target":
      return (
        <g aria-hidden="true">
          <circle cx="204" cy="76" r="36" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="2.1" />
          <circle cx="204" cy="76" r="24" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="2" />
          <circle cx="204" cy="76" r="12" fill="var(--data-b-soft)" stroke="var(--data-b)" strokeWidth="2.1" />
          <circle cx="204" cy="76" r="4" fill="var(--data-ok)" />
          {/* Dardos/impactos */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1">
            <line x1="205" y1="74" x2="232" y2="48" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M226 46 L234 46 L234 54" fill="var(--data-err-soft)" stroke="var(--data-err)" strokeWidth="1.8" strokeLinejoin="round" />
          </g>
          <circle cx="182" cy="59" r="3.4" fill="var(--data-a)" stroke="var(--ink-primary)" strokeWidth="1.3" />
          <circle cx="219" cy="96" r="3.4" fill="var(--data-b)" stroke="var(--ink-primary)" strokeWidth="1.3" />
          <MascotSparkle x={165} y={42} size={4.2} color="var(--data-ok)" />
        </g>
      );

    case "gauge":
      return (
        <g aria-hidden="true">
          {/* Arcos de estado: verde -> ámbar -> rojo */}
          <path d="M164 96 A40 40 0 0 1 190 58" fill="none" stroke="var(--data-ok)" strokeWidth="10" strokeLinecap="round" />
          <path d="M194 57 A40 40 0 0 1 214 57" fill="none" stroke="var(--data-b)" strokeWidth="10" strokeLinecap="round" />
          <path d="M218 58 A40 40 0 0 1 244 96" fill="none" stroke="var(--data-err)" strokeWidth="10" strokeLinecap="round" />
          {/* Contorno sutil base */}
          <line x1="158" y1="104" x2="248" y2="104" stroke="var(--ink-primary)" strokeWidth="2" strokeLinecap="round" />
          {/* Aguja animada */}
          <g
            style={{ transformOrigin: "204px 98px" }}
            className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-[-28deg]"
          >
            <line x1="204" y1="98" x2="188" y2="66" stroke="var(--ink-primary)" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          <circle cx="204" cy="98" r="6.5" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="2.3" />
          <circle cx="204" cy="98" r="2.2" fill="var(--data-a)" />
          <MascotSparkle x={170} y={40} size={4.1} color="var(--data-ok)" />
        </g>
      );

    case "tube":
      return (
        <g aria-hidden="true">
          {/* Banda/tubo ε-insensible */}
          <path d="M158 84 Q202 62 246 46 L246 78 Q202 94 158 116 Z" fill="var(--data-a-soft)" fillOpacity="0.85" />
          <path d="M158 84 Q202 62 246 46" fill="none" stroke="var(--data-a)" strokeWidth="1.6" strokeDasharray="4 3" />
          <path d="M158 116 Q202 94 246 78" fill="none" stroke="var(--data-a)" strokeWidth="1.6" strokeDasharray="4 3" />
          {/* Curva central */}
          <path d="M158 100 Q202 78 246 62" fill="none" stroke="var(--ink-primary)" strokeWidth="2.3" strokeLinecap="round" />
          {/* Puntos dentro */}
          <circle cx="176" cy="92" r="3.4" fill="var(--data-ok)" />
          <circle cx="204" cy="79" r="3.4" fill="var(--data-ok)" />
          <circle cx="230" cy="67" r="3.4" fill="var(--data-ok)" />
          {/* Puntos fuera (vectores soporte en ámbar) */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1">
            <circle cx="192" cy="52" r="5" fill="var(--data-b)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          </g>
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-y-1">
            <circle cx="226" cy="102" r="5" fill="var(--data-b)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          </g>
          <MascotSparkle x={165} y={48} size={4} color="var(--data-a)" />
        </g>
      );

    case "neighbors":
      return (
        <g aria-hidden="true">
          {/* Radio K punteado */}
          <circle
            cx="202"
            cy="76"
            r="30"
            fill="var(--data-a-soft)"
            fillOpacity="0.45"
            stroke="var(--data-a)"
            strokeWidth="2"
            strokeDasharray="4.5 4"
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-105"
            style={{ transformOrigin: "202px 76px" }}
          />
          {/* Conexiones a los 3 vecinos más cercanos */}
          <g stroke="var(--ink-primary)" strokeWidth="1.5" strokeOpacity="0.5">
            <line x1="202" y1="76" x2="186" y2="62" />
            <line x1="202" y1="76" x2="218" y2="64" />
            <line x1="202" y1="76" x2="196" y2="96" />
          </g>
          {/* Vecinos dentro del radio */}
          <circle cx="186" cy="62" r="5.5" fill="var(--data-a)" stroke="var(--ink-primary)" strokeWidth="1.6" />
          <circle cx="218" cy="64" r="5.5" fill="var(--data-a)" stroke="var(--ink-primary)" strokeWidth="1.6" />
          <circle cx="196" cy="96" r="5.2" fill="var(--data-b)" stroke="var(--ink-primary)" strokeWidth="1.6" />
          {/* Punto consulta */}
          <circle cx="202" cy="76" r="6" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="2.2" />
          <circle cx="202" cy="76" r="2.2" fill="var(--data-ok)" />
          {/* Vecinos fuera */}
          <circle cx="240" cy="48" r="4.2" fill="var(--data-b-soft)" stroke="var(--data-b)" strokeWidth="1.6" />
          <circle cx="238" cy="106" r="4.2" fill="var(--data-b-soft)" stroke="var(--data-b)" strokeWidth="1.6" />
          <MascotSparkle x={165} y={40} size={4.1} color="var(--data-a)" />
        </g>
      );

    case "sigmoid":
      return (
        <g aria-hidden="true">
          <rect x="160" y="42" width="84" height="72" rx="10" fill="var(--data-a-soft)" fillOpacity="0.35" />
          {/* Umbral 0.5 */}
          <line x1="164" y1="78" x2="240" y2="78" stroke="var(--data-b)" strokeWidth="1.8" strokeDasharray="4 3" />
          {/* Curva S */}
          <path d="M164 104 C188 104 192 78 202 78 C212 78 216 52 240 52" fill="none" stroke="var(--data-a)" strokeWidth="2.8" strokeLinecap="round" />
          {/* Punto deslizándose sobre la curva en hover */}
          <circle
            cx="202"
            cy="78"
            r="6"
            fill="var(--data-b)"
            stroke="var(--ink-primary)"
            strokeWidth="2"
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-4 motion-safe:group-hover:-translate-y-4"
          />
          <circle cx="170" cy="104" r="3" fill="var(--ink-primary)" />
          <circle cx="234" cy="52" r="3" fill="var(--data-ok)" />
          <MascotSparkle x={170} y={50} size={4.1} color="var(--data-b)" />
        </g>
      );

    case "bell":
      return (
        <g aria-hidden="true" transform="translate(2, 0)">
          {/* Base */}
          <line x1="156" y1="108" x2="248" y2="108" stroke="var(--ink-primary)" strokeWidth="2" strokeLinecap="round" />
          {/* Campana azul */}
          <path d="M158 108 C172 108 176 48 192 48 C208 48 212 108 226 108 Z" fill="var(--data-a-soft)" fillOpacity="0.8" />
          <path d="M158 108 C172 108 176 48 192 48 C208 48 212 108 226 108" fill="none" stroke="var(--data-a)" strokeWidth="2.3" strokeLinecap="round" />
          {/* Campana ámbar */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-x-1.5">
            <path d="M180 108 C194 108 198 62 214 62 C230 62 234 108 246 108 Z" fill="var(--data-b-soft)" fillOpacity="0.7" />
            <path d="M180 108 C194 108 198 62 214 62 C230 62 234 108 246 108" fill="none" stroke="var(--data-b)" strokeWidth="2.3" strokeLinecap="round" />
          </g>
          <MascotSparkle x={232} y={42} size={4.2} color="var(--data-b)" />
        </g>
      );

    case "blocks":
      return (
        <g aria-hidden="true">
          {/* Bloque 1 (azul) */}
          <rect x="166" y="90" width="60" height="22" rx="6" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="2.1" />
          <circle cx="180" cy="101" r="2.6" fill="var(--data-a)" />
          {/* Bloque 2 (ámbar) */}
          <rect x="174" y="65" width="52" height="22" rx="6" fill="var(--data-b-soft)" stroke="var(--data-b)" strokeWidth="2.1" />
          <circle cx="188" cy="76" r="2.6" fill="var(--data-b)" />
          {/* Bloque 3 (esmeralda, sube ligeramente en hover) */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-2">
            <rect x="182" y="40" width="44" height="22" rx="6" fill="var(--data-ok-soft)" stroke="var(--data-ok)" strokeWidth="2.1" />
            <circle cx="196" cy="51" r="2.6" fill="var(--data-ok)" />
          </g>
          {/* Flecha ascendente */}
          <path d="M238 106 L238 42 M232 49 L238 41 L244 49" fill="none" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <MascotSparkle x={165} y={46} size={4.1} color="var(--data-ok)" />
        </g>
      );

    case "dendrogram":
      return (
        <g aria-hidden="true">
          {/* Llaves jerárquicas */}
          <path
            d="M168 100 L168 78 L190 78 L190 100 M216 100 L216 66 L238 66 L238 100 M179 78 L179 44 L227 44 L227 66"
            fill="none"
            stroke="var(--ink-primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="179" cy="44" r="4.5" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="2" />
          {/* 4 hojas */}
          <circle cx="168" cy="104" r="6.5" fill="var(--data-a)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          <circle cx="190" cy="104" r="6.5" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="1.9" />
          <circle cx="216" cy="104" r="6.5" fill="var(--data-b)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          <circle cx="238" cy="104" r="6.5" fill="var(--data-ok)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          <MascotSparkle x={203} y={29} size={4.3} color="var(--data-a)" />
        </g>
      );

    case "prism":
      return (
        <g aria-hidden="true">
          {/* Sombra / plano 2D proyectado abajo */}
          <polygon points="202,94 240,104 202,116 164,104" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="194" cy="105" r="2.8" fill="var(--data-a)" />
          <circle cx="211" cy="104" r="2.8" fill="var(--data-b)" />
          {/* Líneas de proyección */}
          <g stroke="var(--ink-primary)" strokeWidth="1.3" strokeOpacity="0.4" strokeDasharray="3 3">
            <line x1="176" y1="68" x2="176" y2="103" />
            <line x1="228" y1="68" x2="228" y2="103" />
          </g>
          {/* Cubo 3D flotante */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-2">
            <polygon points="202,32 228,46 202,60 176,46" fill="var(--data-b-soft)" stroke="var(--ink-primary)" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="176,46 202,60 202,86 176,72" fill="var(--data-a-soft)" stroke="var(--ink-primary)" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="228,46 202,60 202,86 228,72" fill="var(--data-ok-soft)" stroke="var(--ink-primary)" strokeWidth="2" strokeLinejoin="round" />
          </g>
          <MascotSparkle x={165} y={36} size={4.1} color="var(--data-b)" />
        </g>
      );

    case "backprop":
      return (
        <g aria-hidden="true">
          {/* Flecha de ida (azul arriba) */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-1.5">
            <path d="M168 58 Q202 36 234 56" fill="none" stroke="var(--data-a)" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M227 57 L235 57 L233 49" fill="none" stroke="var(--data-a)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {/* Flecha de retorno (carmesí abajo) */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-x-1.5">
            <path d="M236 94 Q202 116 170 96" fill="none" stroke="var(--data-err)" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M177 95 L169 95 L171 103" fill="none" stroke="var(--data-err)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {/* Nodo / peso central */}
          <circle cx="202" cy="76" r="14" fill="var(--data-b-soft)" stroke="var(--data-b)" strokeWidth="2.2" />
          <circle cx="202" cy="76" r="4.5" fill="var(--data-b)" />
          <circle cx="166" cy="76" r="7" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="2" />
          <circle cx="238" cy="76" r="7" fill="var(--data-err-soft)" stroke="var(--data-err)" strokeWidth="2" />
          <MascotSparkle x={202} y={28} size={3.9} color="var(--data-a)" />
        </g>
      );

    case "grid":
      return (
        <g aria-hidden="true">
          {/* Rejilla de píxeles 4x4 */}
          <rect x="166" y="42" width="72" height="72" rx="8" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="2.1" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const shaded = (r + c) % 3 === 0;
              return (
                <rect
                  key={`${r}-${c}`}
                  x={170 + c * 16.5}
                  y={46 + r * 16.5}
                  width="14.5"
                  height="14.5"
                  rx="2.5"
                  fill={shaded ? "var(--data-a-soft)" : "var(--bg-subtle)"}
                  stroke="var(--border-subtle)"
                  strokeWidth="1"
                />
              );
            })
          )}
          {/* Filtro 2x2 ámbar deslizándose en hover */}
          <rect
            x="169"
            y="45"
            width="33"
            height="33"
            rx="5"
            fill="var(--data-b-soft)"
            fillOpacity="0.45"
            stroke="var(--data-b)"
            strokeWidth="2.6"
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-[16.5px] motion-safe:group-hover:translate-y-[16.5px]"
          />
          <MascotSparkle x={244} y={36} size={4.1} color="var(--data-b)" />
        </g>
      );

    case "tape":
      return (
        <g aria-hidden="true">
          {/* Bucle recurrente superior */}
          <path d="M180 62 C180 34 226 34 226 62" fill="none" stroke="var(--data-a)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="4 3" />
          <path d="M221 57 L226 63 L231 57" fill="none" stroke="var(--data-a)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          {/* 3 celdas secuenciales */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1">
            <rect x="160" y="66" width="24" height="32" rx="6" fill="var(--data-a-soft)" stroke="var(--data-a)" strokeWidth="2" />
            <circle cx="172" cy="82" r="4" fill="var(--data-a)" />
          </g>
          <rect x="191" y="66" width="24" height="32" rx="6" fill="var(--data-b-soft)" stroke="var(--data-b)" strokeWidth="2" />
          <circle cx="203" cy="82" r="4" fill="var(--data-b)" />
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1">
            <rect x="222" y="66" width="24" height="32" rx="6" fill="var(--data-ok-soft)" stroke="var(--data-ok)" strokeWidth="2" />
            <circle cx="234" cy="82" r="4" fill="var(--data-ok)" />
          </g>
          {/* Flechas conectoras */}
          <line x1="184" y1="82" x2="191" y2="82" stroke="var(--ink-primary)" strokeWidth="2" />
          <line x1="215" y1="82" x2="222" y2="82" stroke="var(--ink-primary)" strokeWidth="2" />
          <MascotSparkle x={165} y={44} size={4.1} color="var(--data-b)" />
        </g>
      );

    case "slots":
      return (
        <g aria-hidden="true">
          {/* Palanca lateral */}
          <g
            style={{ transformOrigin: "230px 92px" }}
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-[20deg]"
          >
            <line x1="230" y1="92" x2="241" y2="54" stroke="var(--ink-primary)" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="242" cy="50" r="6" fill="var(--data-err)" stroke="var(--ink-primary)" strokeWidth="1.9" />
          </g>
          {/* Cuerpo tragaperras */}
          <rect x="162" y="54" width="68" height="58" rx="10" fill="var(--data-b-soft)" stroke="var(--ink-primary)" strokeWidth="2.2" />
          {/* 3 ventanas de colores */}
          <rect x="170" y="68" width="15" height="24" rx="4" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          <rect x="188.5" y="68" width="15" height="24" rx="4" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          <rect x="207" y="68" width="15" height="24" rx="4" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          <circle cx="177.5" cy="80" r="4.2" fill="var(--data-a)" />
          <circle cx="196" cy="80" r="4.2" fill="var(--data-ok)" />
          <circle cx="214.5" cy="80" r="4.2" fill="var(--data-b)" />
          {/* Moneda ámbar arriba */}
          <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-2">
            <circle cx="196" cy="40" r="7.5" fill="var(--data-b)" stroke="var(--ink-primary)" strokeWidth="1.8" />
            <circle cx="196" cy="40" r="3" fill="var(--data-b-soft)" />
          </g>
          <MascotSparkle x={170} y={38} size={4.1} color="var(--data-b)" />
        </g>
      );

    case "wave":
      return (
        <g aria-hidden="true">
          <rect x="158" y="46" width="88" height="66" rx="10" fill="var(--data-a-soft)" fillOpacity="0.35" />
          {/* Serie observada (azul) */}
          <path d="M162 96 L176 74 L188 84 L204 62 L214 72" fill="none" stroke="var(--data-a)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Pronóstico futuro punteado (ámbar) */}
          <path d="M214 72 L228 56 L242 62" fill="none" stroke="var(--data-b)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 4" />
          {/* Línea divisoria pasado/futuro */}
          <line x1="214" y1="48" x2="214" y2="110" stroke="var(--ink-primary)" strokeWidth="1.4" strokeOpacity="0.4" strokeDasharray="3 3" />
          <circle cx="214" cy="72" r="4.5" fill="var(--bg-surface)" stroke="var(--data-a)" strokeWidth="2.2" />
          {/* Punto de pronóstico */}
          <circle
            cx="242"
            cy="62"
            r="5.5"
            fill="var(--data-b)"
            stroke="var(--ink-primary)"
            strokeWidth="1.8"
            className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1.5"
          />
          <MascotSparkle x={236} y={40} size={4.2} color="var(--data-b)" />
        </g>
      );

    case "none":
    default:
      return null;
  }
}
