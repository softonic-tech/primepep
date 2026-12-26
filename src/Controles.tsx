import { useId, useRef } from "react";
import * as Select from "@radix-ui/react-select";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

export function Selector({
  valor,
  cambiar,
  opciones,
  etiqueta,
  inicial,
  filtro = false,
}: {
  valor: string;
  cambiar: (v: string) => void;
  opciones: string[];
  etiqueta: string;
  inicial: string;
  filtro?: boolean;
}) {
  const id = useId();
  const lista = opciones.filter(Boolean);
  return (
    <Select.Root
      value={valor || "__todas"}
      onValueChange={(v) => cambiar(v === "__todas" ? "" : v)}
    >
      <Select.Trigger
        aria-label={etiqueta}
        className="selector-p"
        data-activo={Boolean(valor)}
      >
        {filtro && <SlidersHorizontal size={17} />}
        <Select.Value />
        <Select.Icon>
          <ChevronDown size={17} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          className="menu-p"
          position="popper"
          sideOffset={7}
          collisionPadding={12}
        >
          <Select.ScrollUpButton>
            <ChevronUp size={16} />
          </Select.ScrollUpButton>
          <Select.Viewport className="lista-p">
            <Select.Group>
              <Select.Label>{etiqueta}</Select.Label>
              {["", ...lista].map((v) => (
                <Select.Item
                  className="opcion-p"
                  key={id + v}
                  value={v || "__todas"}
                >
                  <Select.ItemText>{v || inicial}</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check size={17} />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Group>
          </Select.Viewport>
          <Select.ScrollDownButton>
            <ChevronDown size={16} />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
export function Buscador({
  valor,
  cambiar,
  texto,
}: {
  valor: string;
  cambiar: (valor: string) => void;
  texto: string;
}) {
  const campo = useRef<HTMLInputElement>(null);
  return (
    <div className="campo-busqueda">
      <Search size={20} />
      <input
        type="search"
        ref={campo}
        aria-label={texto}
        placeholder={texto}
        value={valor}
        onChange={(e) => cambiar(e.target.value)}
      />
      {valor && (
        <button
          type="button"
          aria-label="Borrar búsqueda"
          onClick={() => {
            cambiar("");
            campo.current?.focus();
          }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
