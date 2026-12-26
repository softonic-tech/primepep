# PRIMEPEP

Frontend en español con React, TypeScript y Vite. El archivo incluye el código editable y una compilación en `dist/`. El servidor Node/MongoDB se mantiene aparte. El contrato técnico recibido está en `BACKEND_API.md`.

## Inicio local

Usa Node.js 22.12 o una versión posterior compatible y npm. Desde esta carpeta ejecuta los siguientes comandos.

```sh
npm ci
npm run dev
```

Abre la dirección local indicada por Vite. Para comprobar los tipos, crear la compilación y servirla en local, ejecuta lo siguiente.

```sh
npm run typecheck
npm run build
npm run preview
```

Para alojar la compilación, sirve el contenido de `dist/` en la raíz del dominio. Redirige las rutas internas a `/index.html` cuando no haya un archivo estático. Se incluyen reglas para Netlify y Vercel. Abrir index.html con doble clic no carga los módulos de Vite.

## Catálogo y temas

- Sin `VITE_API_URL`, la tienda usa los 31 artículos de `src/products.ts`. Las cantidades, existencias y tarifas son datos de ejemplo del proyecto recibido. La cesta permite descargar una lista CSV. No se tramitan pedidos ni pagos reales.
- La portada, la búsqueda, los filtros, las fichas, los favoritos y la cesta están en `src/Tienda.tsx`. El tema se gestiona en `src/Tema.tsx`. Los estilos están en `src/estilo.css`, `src/movimiento.css`, `src/tema.css` y `src/tienda.css`.
- La marca completa se encuentra en `public/assets/primepep.png`. Es una reproducción de la referencia, con el lema original. Se utiliza en las dos apariencias, incluidas la cabecera y las etiquetas. Para sustituirla, usa una imagen de proporción 3:1 con el diseño centrado sobre negro.
- `src/components/Vial.tsx` aplica la etiqueta y la presentación elegida a las dos fotografías de `public/assets/viales-dual.png`. La mitad izquierda corresponde al tema claro y la derecha al oscuro. Los accesorios usan las ilustraciones de `public/productos` en el tema claro y las dos mitades de `public/assets/accesorios-oscuro.png` en el oscuro. Son imágenes ilustrativas, no referencias de medición. La portada se gestiona desde `src/components/Portada.tsx`.
- Las rutas de cuenta, administración, promotores, seguimiento, pago y políticas se conservan en `src/pages`. Las pantallas anteriores de catálogo y producto se conservan como referencia de integración. Las rutas activas se definen en `src/App.tsx`.

## Conexión y publicación

1. Copia `.env.example` a `.env.local`. Define la URL del servidor en `VITE_API_URL` y configura los orígenes permitidos en el servidor. Al conectar el servidor, el catálogo se obtiene de la API. Si falla, la tienda no sustituye las existencias reales por datos de ejemplo.
2. Configura la URL de la tienda y el correo de contacto. Revisa los marcadores `primepep.invalid`, las cuentas sociales, los datos de empresa y banco, las tarifas, promociones, moneda y condiciones legales heredadas del proyecto original. Sustituye todos los datos de ejemplo antes de publicar.
3. Las variables VITE_ son públicas. Usa únicamente claves publicables. Las credenciales privadas de pagos, transporte y correo corresponden al servidor. No incluyas claves privadas en el navegador.
4. Comprueba los permisos y las sesiones, las existencias, la cesta, los descuentos y los pagos de prueba con el servidor real. Las cuentas, el panel de administración, los pedidos, el seguimiento y el correo transaccional dependen del servidor. El formulario de contacto usa el cliente de correo local si se configura un destinatario.
5. Recompila después de editar variables, imágenes o código. Verifica la información de cada producto y las condiciones comerciales y normativas aplicables antes de ofrecerlo.

## Interfaz y navegación

- Las páginas de acceso, ayuda y documentación comparten la cabecera, el pie y el selector de tema de la tienda. El diseño de estas páginas está en `src/Interior.tsx` y `src/interior.css`. La ilustración de acceso usa las dos mitades de `public/assets/helice.png`.
- Los controles de búsqueda y selección se encuentran en `src/Controles.tsx`. El catálogo permite combinar búsqueda, presentación y orden de precio o nombre. El botón «Restablecer» recupera el listado completo.
- Los menús admiten navegación por teclado con las flechas, Intro y Escape. Las animaciones respetan la preferencia de movimiento reducido del dispositivo.
- La administración de demostración incluye lógica de acceso en el navegador. Antes de publicar, elimina las credenciales de prueba e implementa autenticación y autorización en el servidor para cada operación protegida.

## Fichas y pie de página

El archivo `src/fichas.ts` contiene resúmenes en español por identificador de producto. Los primeros 21 adaptan la información del catálogo público de [Pepnova](https://pepnova.uk/shop) y del proyecto facilitado. Las otras diez referencias proceden del proyecto facilitado. Son resúmenes editoriales, no certificados ni afirmaciones de eficacia. Verifica la identidad y composición con la documentación de cada proveedor antes de publicar. Para añadir nuevas fichas usa el mismo identificador que en el catálogo. Si no hay coincidencia solo se muestra el aviso de investigación.

Los enlaces del pie se administran en `src/Pie.tsx`. Su diseño y el de los nuevos resúmenes se encuentran en `src/cierre.css`.

## Cabecera y pie compartidos

Todas las rutas de `src/App.tsx` utilizan `Tienda`. Las páginas informativas y de acceso se muestran mediante `Outlet` dentro de `Interior`. Las pantallas de gestión y el pago conectado utilizan `Tienda gestion` para conservar sus controles propios. Añade futuras rutas al grupo correspondiente sin repetir el logotipo, el selector de tema ni el pie. En modo de demostración, la ruta `/checkout` muestra la cesta dentro de la página.
