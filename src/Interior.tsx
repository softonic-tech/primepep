import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight } from "lucide-react";
const acceso = [
  "/login",
  "/forgot-password",
  "/reset-password",
  "/admin/login",
];
const documentos: Record<string, string> = {
  "/shipping": "Envíos",
  "/refund": "Devoluciones",
  "/privacy": "Privacidad",
  "/terms": "Condiciones",
  "/legal": "Aviso legal",
  "/standards": "Estándares",
  "/rewards-terms": "Recompensas",
};
export default function Interior({
  ruta,
  children,
}: {
  ruta: string;
  children: ReactNode;
}) {
  const cuenta = acceso.includes(ruta);
  const doc = !!documentos[ruta];
  const pagina = useRef<HTMLDivElement>(null);
  const [indice, fijar] = useState<string[]>([]);
  const [actual, activar] = useState(0);
  useLayoutEffect(() => {
    if (!doc) return;
    const titulos = Array.from(pagina.current!.querySelectorAll("main h2"));
    fijar(
      titulos.map((n, i) => {
        n.id = "apartado-" + i;
        return n.textContent?.trim().replace(/^\d+[.)]\s*/, "") || "";
      }),
    );
    function actualizar() {
      let i = 0;
      titulos.forEach((t, j) => {
        if (t.getBoundingClientRect().top < 170) i = j;
      });
      activar(i);
    }
    actualizar();
    window.addEventListener("scroll", actualizar, { passive: true });
    return () => window.removeEventListener("scroll", actualizar);
  }, [doc, ruta]);
  const recuperar = ruta === "/forgot-password" || ruta === "/reset-password";
  return (
    <div
      className={
        "interior " + (cuenta ? "cuenta" : doc ? "documento" : "servicio")
      }
      data-ruta={ruta}
    >
      <div className="marco">
        {cuenta && <div className="helice" aria-hidden="true" />}
        {doc && (
          <aside className="indice-doc">
            <span>Información</span>
            <nav>
              {Object.entries(documentos).map(([url, t]) => (
                <Link
                  key={url}
                  to={url}
                  aria-current={ruta === url ? "page" : undefined}
                >
                  {t}
                  <ChevronRight size={15} />
                </Link>
              ))}
            </nav>
            {indice.length > 1 && (
              <details>
                <summary>En esta página</summary>
                {indice.map((n, i) => (
                  <button
                    key={i}
                    aria-current={actual === i ? "location" : undefined}
                    onClick={() =>
                      document.getElementById("apartado-" + i)?.scrollIntoView()
                    }
                  >
                    {n}
                  </button>
                ))}
              </details>
            )}
          </aside>
        )}
        <div ref={pagina} className="contenido-p">
          {recuperar && (
            <Link className="regreso" to="/login">
              <ArrowLeft size={16} />
              Volver al inicio de sesión
            </Link>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
