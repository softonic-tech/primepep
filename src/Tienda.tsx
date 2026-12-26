import { fichas } from "./fichas";
import Pie from "./Pie";
import Interior from "./Interior";
import { Buscador, Selector } from "./Controles";

import Portada from "./components/Portada";
import { Vial, esAccesorio } from "./components/Vial";
import { Suspense, useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  Search,
  Heart,
  ShoppingBag,
  Plus,
  Minus,
  X,
  ArrowRight,
  Dna,
  Menu,
  Trash2,
  UserRound,
  FileDown,
} from "lucide-react";
import {
  products,
  formatDosageLabel,
  type Product,
  type Dosage,
} from "./products";
import { useCart } from "./context/CartContext";
import { useCurrency } from "./context/CurrencyContext";
import { Tema, useTema } from "./Tema";
import { getCartUnitPrice } from "./utils/pricing";
import { DEFAULT_DISCOUNT_SETTINGS, getSiteSetting } from "./lib/settings";
import { loadProductsFromSupabase } from "./lib/supabase-db";
import { CONFIG } from "./lib/config";
import "./estilo.css";
import "./movimiento.css";
import "./tema.css";
import "./tienda.css";
import "./interior.css";
import "./cierre.css";

const demo = !CONFIG.API_URL;
const destacados = ["bpc-157", "ghk-cu", "tb-500", "semax"];
const etiqueta = (d: Dosage) =>
  formatDosageLabel(
    d.mg,
    d.unit ?? (typeof d.mg === "number" ? "MG" : undefined),
  );
const enlace = (p: Product) => "/product/" + encodeURIComponent(p.id);
const normal = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[-\s]/g, "");
const titulos = {
  menu: "Menú",
  buscar: "Buscar productos",
  favoritos: "Mis favoritos",
  cesta: "Mi cesta",
};
type Panel = keyof typeof titulos;
function Accesorio({
  id,
  nombre,
  imagen,
  mini = false,
}: {
  id: string;
  nombre: string;
  imagen?: string | null;
  mini?: boolean;
}) {
  const oscuro = useTema() === "oscuro";
  return (
    <img
      className={mini ? "miniatura accesorio" : "photo accesorio"}
      src={
        oscuro
          ? "/assets/accesorios-oscuro.png"
          : imagen || "/productos/" + id + ".svg"
      }
      style={{ objectPosition: id === "sharps-container" ? "left" : "right" }}
      alt={nombre}
    />
  );
}
function Foto({ p, d }: { p: Product; d?: Dosage }) {
  const seleccion = d ?? p.dosages[0];
  if (!esAccesorio(p.id))
    return (
      <Vial
        id={p.id}
        nombre={p.name}
        cantidad={seleccion ? etiqueta(seleccion) : undefined}
        className="photo"
      />
    );
  return <Accesorio id={p.id} nombre={p.name} imagen={p.image} />;
}
function leer() {
  try {
    return JSON.parse(
      localStorage.getItem("primepep.favoritos") || "[]",
    ) as string[];
  } catch {
    return [];
  }
}
export default function Tienda({
  children,
  gestion = false,
}: {
  children?: React.ReactNode;
  gestion?: boolean;
}) {
  const tema = useTema(),
    { pathname, hash, state } = useLocation(),
    { slug } = useParams();
  const inicio = pathname === "/";
  const [datos, setDatos] = useState<Product[]>(demo ? products : []);
  const [cargando, cargar] = useState(!demo);
  const [oferta, setOferta] = useState(DEFAULT_DISCOUNT_SETTINGS);
  const [guardados, guardar] = useState(leer);
  const [panel, abrir] = useState<Panel | null>(null);
  const [consulta, buscar] = useState(""),
    [filtro, filtrar] = useState(""),
    [unidad, elegir] = useState("");
  const [orden, ordenar] = useState("");
  const [indice, seleccionar] = useState(0);
  const caja = useRef<HTMLDialogElement>(null);
  const { items, addItem, removeItem, updateQuantity, totalItems, totalPrice } =
    useCart();
  const { format } = useCurrency();
  const actual = datos.find((p) => p.id === slug);
  const ficha = actual && fichas[actual.id];
  const dosis = actual?.dosages[indice];
  const coste = (d: Dosage) => getCartUnitPrice(d.originalPrice, 1, oferta);
  const favoritos = datos.filter((p) => guardados.includes(p.id));
  const grupo = destacados
    .map((id) => datos.find((p) => p.id === id))
    .filter(Boolean) as Product[];
  const lista = inicio
    ? [...grupo, ...datos.filter((p) => !grupo.includes(p))].slice(0, 4)
    : datos.filter(
        (p) =>
          normal(p.name).includes(normal(filtro)) &&
          (!unidad || p.dosages.some((d) => etiqueta(d) === unidad)),
      );
  const precio = (p: Product) => {
    const d = p.dosages.find((d) => etiqueta(d) === unidad) || p.dosages[0];
    return d ? coste(d) : Infinity;
  };
  if (!inicio && orden)
    lista.sort((a, b) =>
      orden === "Nombre (A–Z)"
        ? a.name.localeCompare(b.name, "es")
        : orden === "Precio ascendente"
          ? precio(a) - precio(b)
          : precio(b) - precio(a),
    );
  const resultados =
    panel === "favoritos"
      ? favoritos
      : datos.filter((p) =>
          normal(p.name + " " + p.dosages.map(etiqueta).join(" ")).includes(
            normal(consulta),
          ),
        );
  useEffect(() => {
    if (demo) return;
    let activo = true;
    Promise.all([
      loadProductsFromSupabase(),
      getSiteSetting("discount_settings", DEFAULT_DISCOUNT_SETTINGS),
    ])
      .then(([ps, s]) => {
        if (activo) {
          setDatos(ps);
          setOferta(s);
        }
      })
      .finally(() => {
        if (activo) cargar(false);
      });
    return () => {
      activo = false;
    };
  }, []);
  useEffect(() => {
    abrir(null);
    seleccionar(
      Math.max(
        0,
        actual?.dosages.findIndex((d) => etiqueta(d) === state?.unidad) ?? 0,
      ),
    );
    if (hash === "#nosotros")
      requestAnimationFrame(() =>
        document.getElementById("nosotros")?.scrollIntoView(),
      );
  }, [pathname, hash, actual, state]);
  useEffect(() => {
    const dialog = caja.current!;
    if (panel) {
      if (!dialog.open) dialog.showModal();
      dialog.querySelector("input")?.focus();
    } else dialog.close();
  }, [panel]);
  useEffect(() => {
    const obs = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("aparece");
          obs.unobserve(e.target);
        }
      }),
    );
    document
      .querySelectorAll(".prime article,.prime .info")
      .forEach((el, i) => {
        (el as HTMLElement).style.setProperty("--delay", (i % 4) * 55 + "ms");
        obs.observe(el);
      });
    return () => obs.disconnect();
  }, [datos, filtro, unidad, pathname]);
  function favorito(p: Product) {
    const marcado = guardados.includes(p.id);
    return (
      <button
        className={"fav " + (marcado ? "saved" : "")}
        aria-label={"Favorito " + p.name}
        aria-pressed={marcado}
        onClick={() => {
          const nuevos = marcado
            ? guardados.filter((x) => x !== p.id)
            : [...guardados, p.id];
          guardar(nuevos);
          try {
            localStorage.setItem("primepep.favoritos", JSON.stringify(nuevos));
          } catch {}
        }}
      >
        <Heart />
      </button>
    );
  }
  function agregar(p: Product, d: Dosage) {
    addItem({
      productId: p.id,
      name: p.name,
      dosage: etiqueta(d),
      quantity: 1,
      basePrice: d.originalPrice,
      originalPrice: d.originalPrice,
      price: coste(d),
      image: p.image,
    });
    abrir("cesta");
  }
  function descargar() {
    const campo = (s: string | number) =>
      '"' +
      String(s)
        .replace(/^[=+@-]/, "'$&")
        .replaceAll('"', '""') +
      '"';
    const filas = items.map((i) =>
      [i.name, i.dosage, i.quantity].map(campo).join(";"),
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        ["\uFEFFProducto;Presentación;Cantidad\r\n" + filas.join("\r\n")],
        { type: "text/csv;charset=utf-8" },
      ),
    );
    a.download = "PRIMEPEP.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }
  const logo = (
    <Link to="/" className="logo">
      <img alt="PRIMEPEP · Premium Peptides" src="/assets/primepep.png" />
    </Link>
  );
  const nav = (
    <nav onClick={() => abrir(null)}>
      <Link to="/shop">Catálogo</Link>
      <Link to="/#nosotros">Nosotros</Link>
      <Link to="/faq">Preguntas frecuentes</Link>
    </nav>
  );
  const aviso = demo ? (
    <p className="note">
      Catálogo de demostración. Los precios y las existencias son orientativos.
      No se procesan pedidos.
    </p>
  ) : null;
  const cabecera = (
    <header>
      <div className="wrap bar">
        <button
          className="mobile"
          aria-label="Menú"
          onClick={() => abrir("menu")}
        >
          <Menu />
        </button>
        {logo}
        {nav}
        <div className="actions">
          <Tema />
          <button
            aria-label="Buscar"
            onClick={() => {
              buscar("");
              abrir("buscar");
            }}
          >
            <Search />
          </button>
          <button aria-label="Favoritos" onClick={() => abrir("favoritos")}>
            <Heart />
          </button>
          <button aria-label="Cesta" onClick={() => abrir("cesta")}>
            <ShoppingBag />
            <b id="count" key={totalItems} className="pulso">
              {totalItems}
            </b>
          </button>
        </div>
      </div>
    </header>
  );
  const compraDemo = demo && pathname === "/checkout";
  const cesta =
    (compraDemo || panel === "cesta") &&
    (items.length ? (
      <>
        {items.map((i) => {
          const p = datos.find((p) => p.id === i.productId);
          return (
            <div
              className="item"
              key={
                i.productId +
                i.dosage +
                String(i.isPromoFree) +
                String(i.isPreorder)
              }
            >
              {esAccesorio(i.productId) ? (
                <Accesorio
                  mini
                  id={i.productId}
                  nombre={p?.name || i.name}
                  imagen={p?.image}
                />
              ) : (
                <Vial
                  id={i.productId}
                  nombre={p?.name || i.name}
                  cantidad={i.dosage}
                  className="miniatura"
                />
              )}
              <div className="linea-cesta">
                {p?.name || i.name}
                <small>
                  {i.dosage} · {format(i.price * i.quantity)}
                </small>
              </div>
              {!i.isFree && !i.isPromoFree ? (
                <>
                  <div className="qty">
                    <button
                      aria-label="Reducir"
                      onClick={() =>
                        i.quantity === 1
                          ? removeItem(i.productId, i.dosage)
                          : updateQuantity(
                              i.productId,
                              i.dosage,
                              i.quantity - 1,
                            )
                      }
                    >
                      <Minus />
                    </button>
                    {i.quantity}
                    <button
                      aria-label="Aumentar"
                      onClick={() =>
                        updateQuantity(i.productId, i.dosage, i.quantity + 1)
                      }
                    >
                      <Plus />
                    </button>
                  </div>
                  <button
                    aria-label="Eliminar"
                    onClick={() => removeItem(i.productId, i.dosage)}
                  >
                    <Trash2 />
                  </button>
                </>
              ) : (
                <small>Regalo</small>
              )}
            </div>
          );
        })}
        <p>Subtotal · {format(totalPrice)}</p>
        {!demo && (
          <Link className="primary" onClick={() => abrir(null)} to="/checkout">
            Finalizar pedido <ArrowRight />
          </Link>
        )}
        <button className={demo ? "primary" : "more"} onClick={descargar}>
          Descargar lista <FileDown />
        </button>
        {aviso}
      </>
    ) : (
      <p>Tu cesta está vacía.</p>
    ));
  const centro = compraDemo ? (
    <main className="wrap block cesta-pagina">
      <h2>{titulos.cesta}</h2>
      {cesta}
      <Link className="more" to="/shop">
        Ver catálogo <ArrowRight />
      </Link>
    </main>
  ) : gestion ? (
    <div className="gestion">{children}</div>
  ) : children ? (
    <Interior ruta={pathname} key={pathname}>
      {children}
    </Interior>
  ) : (
    <main>
      {inicio && (
        <section
          className="hero"
          onPointerMove={(e) => {
            if (
              e.pointerType !== "mouse" ||
              matchMedia("(prefers-reduced-motion: reduce)").matches
            )
              return;
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty("--x", e.clientX - r.left + "px");
            e.currentTarget.style.setProperty("--y", e.clientY - r.top + "px");
          }}
        >
          <Portada />
          <div className="polvo" aria-hidden="true">
            {Array.from({ length: 36 }, (_, i) => (
              <i
                key={i}
                style={
                  {
                    left: 45 + ((i * 23) % 55) + "%",
                    top: 15 + ((i * 19) % 93) + "%",
                    "--size": 1 + (i % 3) + "px",
                    "--drift": ((i * 11) % 72) - 36 + "px",
                    "--t": 2 + (i % 8) / 5 + "s",
                    "--start": (i % 11) / 10 + "s",
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
          <div className="wrap">
            <div className="eyebrow">
              <Dna />
              Investigación científica
            </div>
            <h1>
              <span>Péptidos para</span>
              <em>investigación.</em>
            </h1>
            <p>
              Explora la colección de PRIMEPEP y selecciona los viales para tu
              laboratorio.
            </p>
            <Link className="primary" to="/shop">
              Explorar catálogo <ArrowRight />
            </Link>
          </div>
          {datos.some((p) => p.id === "bpc-157") && (
            <Link className="pin" to="/product/bpc-157">
              <i>
                <Plus />
              </i>
              BPC-157 <span>5 mg</span>
            </Link>
          )}
        </section>
      )}
      {slug ? (
        <section className="wrap block">
          <Link to="/shop" className="more">
            Volver al catálogo
          </Link>
          {actual ? (
            <div className="detalle">
              <Foto p={actual} d={dosis} />
              <div>
                <div className="row">
                  <h2>{actual.name}</h2>
                  {favorito(actual)}
                </div>
                {ficha && (
                  <div className="descripcion-ficha">
                    <h3>{ficha[0]}</h3>
                    <p>{ficha[1]}</p>
                  </div>
                )}
                <div className="uso-p">
                  Uso exclusivo en investigación de laboratorio.
                </div>
                <h3>Presentación</h3>
                <div className="opciones">
                  {actual.dosages.map((d, i) => (
                    <button
                      key={i}
                      aria-pressed={indice === i}
                      onClick={() => seleccionar(i)}
                    >
                      {etiqueta(d)}
                    </button>
                  ))}
                </div>
                {dosis && <h3>{format(coste(dosis))}</h3>}
                <button
                  className="primary"
                  disabled={!dosis?.inStock}
                  onClick={() => dosis && agregar(actual, dosis)}
                >
                  {dosis?.inStock ? "Añadir a la cesta" : "Agotado"}{" "}
                  <ShoppingBag />
                </button>
                {actual.coaUrl && /^https?:/.test(actual.coaUrl) && (
                  <a
                    className="more"
                    href={actual.coaUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Certificado de análisis
                  </a>
                )}
                {aviso}
              </div>
            </div>
          ) : (
            <p>{cargando ? "Cargando…" : "Producto no disponible."}</p>
          )}
        </section>
      ) : (
        <section className="wrap block" id="catalogo">
          <div className="row">
            <h2>{inicio ? "La colección" : "Catálogo de productos"}</h2>
            {inicio && (
              <Link className="more" to="/shop">
                Ver catálogo completo <ArrowRight />
              </Link>
            )}
          </div>
          {!inicio && (
            <>
              <div id="filters">
                <Buscador
                  valor={filtro}
                  cambiar={filtrar}
                  texto="Buscar productos"
                />
                <Selector
                  filtro
                  valor={unidad}
                  cambiar={elegir}
                  inicial="Todas las presentaciones"
                  etiqueta="Presentación"
                  opciones={Array.from(
                    new Set(datos.flatMap((p) => p.dosages.map(etiqueta))),
                  ).sort((a, b) => a.localeCompare(b, "es", { numeric: true }))}
                />
                <Selector
                  valor={orden}
                  cambiar={ordenar}
                  etiqueta="Ordenar por"
                  inicial="Orden recomendado"
                  opciones={[
                    "Nombre (A–Z)",
                    "Precio ascendente",
                    "Precio descendente",
                  ]}
                />
              </div>
              <div className="resumen-p">
                <span aria-live="polite">
                  {lista.length} {lista.length === 1 ? "producto" : "productos"}
                </span>
                {(orden || filtro || unidad) && (
                  <button
                    onClick={() => {
                      filtrar("");
                      elegir("");
                      ordenar("");
                    }}
                  >
                    <X />
                    Restablecer
                  </button>
                )}
              </div>
            </>
          )}
          <div className="grid">
            {lista.map((p) => {
              const d =
                p.dosages.find((x) => etiqueta(x) === unidad) || p.dosages[0];
              return (
                <article key={p.id}>
                  <Link to={enlace(p)} state={{ unidad }}>
                    <Foto p={p} d={d} />
                  </Link>
                  {favorito(p)}
                  <div className="row">
                    <Link to={enlace(p)} state={{ unidad }}>
                      {p.name}
                      <small>
                        {d
                          ? etiqueta(d) + " · " + format(coste(d))
                          : "Sin disponibilidad"}
                      </small>
                    </Link>
                    <Link
                      className="add"
                      aria-label={"Ver " + p.name}
                      to={enlace(p)}
                      state={{ unidad }}
                    >
                      <Plus />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          {!lista.length && (
            <p>
              {cargando
                ? "Cargando…"
                : datos.length
                  ? "Sin resultados. Prueba con otro filtro."
                  : "Catálogo no disponible."}
            </p>
          )}
          {aviso}
        </section>
      )}
      <section className="wrap block info" id="nosotros">
        <h2>Nuestra marca</h2>
        <div>
          <p>
            PRIMEPEP reúne péptidos y material para investigación científica.
            Consulta las presentaciones, guarda tus favoritos y descarga tu
            selección para compartirla con tu equipo.
          </p>
          <p>
            Los productos son de uso exclusivo en laboratorio. No están
            destinados al consumo humano ni al uso veterinario.
          </p>
        </div>
      </section>
    </main>
  );
  const pie = (
    <>
      <Pie logo={logo} />
      <dialog
        ref={caja}
        aria-labelledby="titulo"
        onCancel={() => abrir(null)}
        onClick={(e) => {
          if (
            e.target === caja.current &&
            e.clientX < caja.current.getBoundingClientRect().left
          )
            abrir(null);
        }}
      >
        <div className="row">
          <h2 id="titulo">{panel && titulos[panel]}</h2>
          <button aria-label="Cerrar" onClick={() => abrir(null)}>
            <X />
          </button>
        </div>
        <div id="panel">
          {panel === "menu" && (
            <>
              {nav}
              <Link className="primary" to="/login">
                <UserRound />
                Mi cuenta
              </Link>
            </>
          )}
          {panel === "buscar" && (
            <>
              <Buscador
                texto="Nombre o presentación"
                valor={consulta}
                cambiar={buscar}
              />
              <div className="resumen-p" aria-live="polite">
                {resultados.length}{" "}
                {resultados.length === 1 ? "resultado" : "resultados"}
              </div>
            </>
          )}
          {(panel === "favoritos" || panel === "buscar") &&
            (resultados.length ? (
              resultados.map((p) => (
                <div className="item" key={p.id}>
                  <Link
                    className="resultado-p"
                    onClick={() => abrir(null)}
                    to={enlace(p)}
                  >
                    <Foto p={p} />
                    <span>
                      {p.name}
                      <small>{p.dosages.map(etiqueta).join(" · ")}</small>
                    </span>
                  </Link>
                  {favorito(p)}
                </div>
              ))
            ) : (
              <p>
                {panel === "favoritos"
                  ? "Todavía no tienes favoritos."
                  : "Sin resultados."}
              </p>
            ))}
          {panel === "cesta" && cesta}
          {panel !== "menu" && (
            <Link className="more" onClick={() => abrir(null)} to="/shop">
              Ver catálogo
            </Link>
          )}
        </div>
      </dialog>
    </>
  );
  if (children)
    return (
      <>
        <div className="prime tienda cabecera-p" data-tema={tema}>
          {cabecera}
        </div>
        <Suspense
          key={pathname}
          fallback={
            <div
              role="status"
              aria-label="Cargando página"
              className="min-h-screen"
              style={{ background: "var(--pp-fondo)" }}
            />
          }
        >
          {centro}
        </Suspense>
        <div className="prime tienda pie-p" data-tema={tema}>
          {pie}
        </div>
      </>
    );
  return (
    <div className="prime tienda" data-tema={tema}>
      {cabecera}
      {centro}
      {pie}
    </div>
  );
}
