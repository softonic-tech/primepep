import { Sun, Moon } from "lucide-react";
import { useSyncExternalStore } from "react";
const sistema = matchMedia("(prefers-color-scheme:dark)");
const clave = "primepep.tema";
const actual = () => document.documentElement.dataset.tema || "claro";
function aplicar(tema: string) {
  document.documentElement.dataset.tema = tema;
  document
    .querySelector("meta[name=theme-color]")
    ?.setAttribute("content", tema === "oscuro" ? "#09080b" : "#ffffff");
  window.dispatchEvent(new Event("primepep-tema"));
}
function detectar() {
  let guardado;
  try {
    guardado = localStorage.getItem(clave);
  } catch {}
  aplicar(guardado || (sistema.matches ? "oscuro" : "claro"));
}
detectar();
sistema.addEventListener("change", detectar);
window.addEventListener("storage", (e) => {
  if (!e.key || e.key === clave) detectar();
});
function suscribir(fn: () => void) {
  window.addEventListener("primepep-tema", fn);
  return () => window.removeEventListener("primepep-tema", fn);
}
export const useTema = () => useSyncExternalStore(suscribir, actual);
export function Tema() {
  const oscuro = useTema() === "oscuro";
  const siguiente = oscuro ? "claro" : "oscuro";
  return (
    <button
      type="button"
      id="tema"
      role="switch"
      aria-label="Tema oscuro"
      title={"Cambiar al tema " + siguiente}
      aria-checked={oscuro}
      onClick={() => {
        aplicar(siguiente);
        try {
          localStorage.setItem(clave, siguiente);
        } catch {}
      }}
    >
      <Sun />
      <Moon />
    </button>
  );
}
