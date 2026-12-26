import { Link } from "react-router-dom";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
const grupos = {
  Explorar: {
    "/shop": "Catálogo",
    "/#nosotros": "Nosotros",
    "/standards": "Estándares",
    "/rewards-terms": "Recompensas",
  },
  "Atención al cliente": {
    "/login": "Mi cuenta",
    "/track-order": "Seguir pedido",
    "/shipping": "Envíos",
    "/refund": "Devoluciones",
    "/faq": "Preguntas frecuentes",
  },
  "Información legal": {
    "/legal": "Aviso legal",
    "/privacy": "Privacidad",
    "/terms": "Términos y condiciones",
    "/contact-info": "Datos de contacto",
  },
};
export default function Pie({ logo }: { logo: ReactNode }) {
  return (
    <footer className="cierre">
      <div className="ayuda-p">
        <svg
          viewBox="0 0 1000 200"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {Array.from({ length: 40 }, (_, i) => (
            <path
              key={i}
              d={`M0 ${142 + i * 2} C290 ${165 - i * 4} 370 ${-110 + i * 6} 580 ${83 + i * 2} S850 ${190 - i * 6} 1020 ${30 + i * 3}`}
            />
          ))}
        </svg>
        <div className="wrap">
          <h2>
            ¿Tienes <em>dudas?</em>
          </h2>
          <Link to="/contact">
            Contáctanos <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
      <div className="wrap">
        <div className="directorio">
          <div>
            {logo}
            <p>
              Material de uso exclusivo en investigación de laboratorio. No apto
              para consumo humano ni uso veterinario.
            </p>
          </div>
          {Object.entries(grupos).map(([grupo, enlaces]) => (
            <nav key={grupo} aria-label={grupo}>
              <h3>{grupo}</h3>
              {Object.entries(enlaces).map(([to, t]) => (
                <Link key={to} to={to}>
                  {t}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="firma">
          <small>© {new Date().getFullYear()} PRIMEPEP</small>
          <button
            onClick={() => {
              document
                .querySelector<HTMLElement>("header .logo")
                ?.focus({ preventScroll: true });
              window.scrollTo({
                top: 0,
                behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
                  ? "instant"
                  : "smooth",
              });
            }}
          >
            Volver arriba <ArrowUp size={16} />
          </button>
        </div>
      </div>
    </footer>
  );
}
