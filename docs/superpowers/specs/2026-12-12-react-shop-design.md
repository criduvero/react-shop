# React Shop: diseño

Fecha: 2026-12-12

## Intención

App de ecommerce muy básica para un curso de React. El objetivo es **aprender y analizar** estos requisitos, cada uno bien visible en el código:

1. Aplicación React desarrollada desde cero.
2. Autenticación.
3. Consumo de una API REST.
4. Estado global.
5. Pruebas unitarias de los componentes críticos.

Cada requisito debe poder señalarse en un archivo concreto y entenderse leyéndolo.

## Objetivos

- Ver un listado de productos traídos de DummyJSON.
- Ver el detalle de un producto.
- Iniciar sesión con un usuario de prueba de DummyJSON, mantener la sesión al recargar la página y cerrarla.
- Agregar productos al carrito, cambiar cantidades, eliminarlos y ver el total.
- Hacer que la página del carrito requiera sesión (ruta protegida).
- Pasar los tests unitarios con `npm test`.

## No-objetivos

- Pagos, checkout real, envío de pedidos al servidor (DummyJSON no guarda cambios).
- Registro de usuarios y refresh token.
- Búsqueda, filtros por categoría y paginación.
- Tests e2e.

## Restricciones

- No usar librerías que oculten los conceptos a estudiar (gestores de estado, clientes HTTP, librerías de formularios).
- Las llamadas `fetch` viven solo en `src/api/`, nunca dentro de los componentes.
- Los tests no usan red: todos mockean `fetch`.

## Stack

- **TypeScript** con **Vite** (plantilla `react-ts`, `strict` activado).
- **React Router** para las rutas.
- **Context API + `useReducer`** para el estado global.
- **`fetch` nativo** para la API REST.
- **Vitest + React Testing Library + jsdom** para los tests.
- **Tailwind CSS v4** para estilos, con el plugin `@tailwindcss/vite` y `@import "tailwindcss";` en `index.css`. Clases utilitarias directamente en el JSX, sin librería de componentes.
- API: **DummyJSON** (`https://dummyjson.com`).
- El carrito y el token de sesión se persisten en `localStorage`.

## API (DummyJSON)

| Uso | Endpoint |
|---|---|
| Listado | `GET /products?limit=30` → `{ products, total, skip, limit }` |
| Detalle | `GET /products/:id` |
| Login | `POST /auth/login` body `{ username, password }` → usuario + `accessToken` + `refreshToken` |
| Usuario actual | `GET /auth/me` con header `Authorization: Bearer <accessToken>` |

Usuario de prueba: `emilys` / `emilyspass`. El token dura 60 minutos por defecto.

Toda la comunicación HTTP vive en `src/api/`. Si la respuesta no es `ok`, las funciones lanzan un `Error` con un mensaje legible; los componentes muestran ese mensaje.

## Tipos (`src/types.ts`)

Solo los campos que la app usa, no la respuesta completa de la API:

- `Product`: `id`, `title`, `description`, `price`, `thumbnail`, `images`.
- `User`: `id`, `username`, `firstName`, `lastName`, `email`, `image`.
- `CartItem`: `Pick<Product, 'id' | 'title' | 'price' | 'thumbnail'> & { quantity: number }`.

Las acciones de cada reducer son una **unión discriminada** por `type`, por ejemplo `{ type: 'ADD_ITEM'; product: Product }`. Así TypeScript verifica que cada `case` del `switch` reciba lo que corresponde.

Los contextos se crean como `createContext<Valor | null>(null)`. `useAuth()` y `useCart()` lanzan un error si se usan fuera de su Provider, así los componentes reciben un valor que nunca es `null`.

## Estado global

### AuthContext (`src/context/AuthContext.tsx`)
- Estado: `{ user, token, status }`, donde `status` es `'checking' | 'authenticated' | 'anonymous'`.
- Acciones del reducer: `LOGIN_SUCCESS`, `LOGOUT`, `RESTORE_DONE`.
- Expone: `user`, `status`, `login(username, password)`, `logout()`.
- Al montar: si hay token en `localStorage`, llama a `/auth/me`. Si responde bien, restaura la sesión; si falla (token vencido), hace logout y borra el token.
- Hook `useAuth()`.

### CartContext (`src/context/CartContext.tsx`)
- Estado: `{ items: [{ id, title, price, thumbnail, quantity }] }`.
- Acciones del reducer: `ADD_ITEM` (si ya existe, suma 1), `REMOVE_ITEM`, `UPDATE_QUANTITY` (cantidad < 1 elimina el ítem), `CLEAR`.
- Valores derivados (no guardados en el estado): `totalItems` y `totalPrice`.
- Se carga desde `localStorage` al iniciar y se guarda en cada cambio.
- Hook `useCart()`.
- El reducer se exporta aparte (`cartReducer`) como función pura, para testearlo sin React.

## Pantallas y rutas

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/` | Listado de productos (grilla de `ProductCard`) | Pública |
| `/products/:id` | Detalle con botón "Agregar al carrito" | Pública |
| `/login` | Formulario de login | Pública; si ya hay sesión, redirige a `/` |
| `/cart` | Carrito: ítems, cantidades, total, "Vaciar" y "Finalizar compra" | **Protegida** |

- `Navbar` en todas las páginas: link a inicio, contador del carrito y "Hola, {firstName} / Cerrar sesión" o "Iniciar sesión".
- `ProtectedRoute`: mientras `status === 'checking'` muestra "Cargando…"; si es `anonymous`, redirige a `/login` recordando la ruta de origen, y tras el login vuelve a ella.
- Cualquiera puede agregar al carrito; ver el carrito requiere sesión.
- "Finalizar compra" no llama a la API: vacía el carrito y muestra "¡Gracias por tu compra!".
- Cada pantalla que pide datos muestra estado de carga y de error.

```
┌───────────────────────────────────────────────┐
│ React Shop            🛒 3   Hola, Emily  Salir │
├───────────────────────────────────────────────┤
│ [img]        [img]        [img]        [img]  │
│ iPhone 9     Mascara      Sofa         ...    │
│ $549         $9.99        $299               │
│ [Agregar]    [Agregar]    [Agregar]          │
└───────────────────────────────────────────────┘
```

## Estructura de carpetas

```
src/
  api/          products.ts, auth.ts
  context/      AuthContext.tsx, CartContext.tsx
  components/   Navbar, ProductCard, CartItem, ProtectedRoute, LoginForm
  pages/        ProductsPage, ProductDetailPage, LoginPage, CartPage
  test/         setup.ts
  types.ts      Product, User, CartItem
  App.tsx, main.tsx, index.css
```

Cada test va junto a su archivo (`X.test.tsx`, o `.test.ts` si no renderiza nada).

## Pruebas unitarias (componentes críticos)

Todas con `fetch` mockeado (`vi.stubGlobal` / `vi.fn`), sin red.

| Qué | Casos |
|---|---|
| `cartReducer` | agregar nuevo; agregar repetido suma cantidad; actualizar cantidad; cantidad 0 elimina; eliminar; vaciar |
| `LoginForm` | envía usuario y contraseña; muestra error si el login falla; deshabilita el botón mientras carga |
| `ProductCard` | muestra título y precio; "Agregar" llama a `addItem` con el producto |
| `CartPage` | muestra ítems y total correcto; mensaje de carrito vacío; "Eliminar" quita el ítem |
| `ProtectedRoute` | redirige a `/login` sin sesión; muestra el contenido con sesión |
| `AuthContext` | `login` exitoso guarda token y usuario; token inválido en `/auth/me` deja la sesión anónima |

## Queda a criterio de quien implemente

- Nombres internos, clases de Tailwind concretas y textos menores.
- Formato del precio (por ejemplo `Intl.NumberFormat` en USD).
- Helper de render con providers para los tests, si reduce repetición.
