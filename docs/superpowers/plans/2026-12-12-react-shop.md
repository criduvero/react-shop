# React Shop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ecommerce básico en React + TypeScript que demuestra autenticación, consumo de API REST, estado global con Context + `useReducer` y tests unitarios de componentes críticos.

**Architecture:** SPA con Vite. Toda la red vive en `src/api/` sobre un único helper `request`. Dos contextos (`AuthContext`, `CartContext`) con reducers puros y tipados. Los componentes presentacionales (`LoginForm`, `ProductCard`, `CartItem`) reciben callbacks por props; las páginas los conectan a los contextos y al router.

**Tech Stack:** Vite 8 (`react-ts`), React 19, React Router 8 (modo declarativo, se importa de `react-router`), Tailwind CSS 4 (`@tailwindcss/vite`), Vitest 5, React Testing Library 16, `@testing-library/user-event` 14, `@testing-library/jest-dom`, jsdom.

**Spec:** `docs/superpowers/specs/2026-12-12-react-shop-design.md`

**Modelo por subagente:** cada tarea indica el modelo recomendado para su implementador. Los revisores por tarea usan **sonnet**. Para la revisión final de toda la rama también alcanza **sonnet**, porque la app es chica y el plan ya fija las interfaces.

## Global Constraints

- TypeScript `strict` (lo trae la plantilla `react-ts`; no desactivarlo).
- No usar librerías que oculten los conceptos a estudiar: nada de Redux, Zustand, TanStack Query, axios ni librerías de formularios o de componentes UI.
- `fetch` solo se llama en `src/api/`. Nunca dentro de componentes, páginas ni contextos.
- Los tests no usan red: todos mockean `fetch` con `vi.stubGlobal('fetch', vi.fn(...))`.
- Base URL: `https://dummyjson.com`. Usuario de prueba: `emilys` / `emilyspass`.
- Claves de `localStorage`: `react-shop:token` y `react-shop:cart`.
- Estilos solo con clases de Tailwind en el JSX. `src/index.css` contiene solo `@import "tailwindcss";`.
- Textos de la UI en español. Textos exactos que fija el spec: "Cargando…", "¡Gracias por tu compra!", "Iniciar sesión", "Cerrar sesión", "Hola, {firstName}", "Agregar al carrito", "Vaciar", "Finalizar compra".
- Precios con `formatPrice` (`src/format.ts`): `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`, por ejemplo `549` → `"$549.00"`.
- Los tests se colocan junto a su archivo: `X.test.tsx` (o `.test.ts` si no renderiza nada).
- `npm test` corre todos los tests una sola vez y sale (`vitest run`).

## Review Focus

1. **Carrito corrupto en `localStorage`** (JSON inválido o algo que no es un array): la app arranca con el carrito vacío, sin romperse. El test va en la Task 3.
2. **Login con credenciales malas:** DummyJSON responde 400 con `{ "message": "Invalid credentials" }` y la UI muestra ese mensaje. Los tests van en las Tasks 2 y 5.
3. **Recargar `/cart` con un token válido:** mientras se valida el token se muestra "Cargando…" y después el carrito, sin pasar por `/login`. El test va en la Task 4.
4. **Producto inexistente** (`/products/99999` responde 404): la página muestra el mensaje de error y no se cae. El test va en la Task 6.
5. **Cerrar sesión:** se borran el token de `localStorage` y el usuario, y el carrito se mantiene. El test va en la Task 4.

---

### Task 1: Scaffold del proyecto, tooling y tipos

**Modelo:** sonnet (hay que crear el proyecto en un directorio que no está vacío sin borrar `docs/` ni `README.md`).

**Files:**
- Create: todo lo que genera la plantilla `react-ts` de Vite.
- Modify: `vite.config.ts`, `package.json`, `src/index.css`, `src/App.tsx`, `src/main.tsx`
- Create: `src/test/setup.ts`, `src/types.ts`, `src/format.ts`
- Delete: `src/App.css`, `src/assets/` y otros restos de la demo de la plantilla.
- Test: `src/format.test.ts`

**Interfaces:**
- Produces:
  - `src/types.ts`:
    - `interface Product { id: number; title: string; description: string; price: number; thumbnail: string; images: string[] }`
    - `interface User { id: number; username: string; firstName: string; lastName: string; email: string; image: string }`
    - `type CartItem = Pick<Product, 'id' | 'title' | 'price' | 'thumbnail'> & { quantity: number }`
  - `src/format.ts`: `formatPrice(value: number): string`

- [ ] **Step 1: Generar la plantilla en una carpeta temporal y moverla a la raíz sin pisar `README.md` ni `docs/`**

```bash
mkdir .scaffold && (cd .scaffold && npm create vite@latest react-shop -- --template react-ts --no-interactive)
rsync -a --exclude README.md .scaffold/react-shop/ ./ && rm -rf .scaffold
npm install
npm install react-router
npm install -D tailwindcss @tailwindcss/vite vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom @testing-library/dom
```

Si `create-vite` pregunta algo de todas formas, aceptar los valores por defecto y responder que no a "install and start now".

Check: `ls docs/superpowers/specs` todavía lista el spec, `git diff README.md` no muestra cambios y `package.json` tiene `"name": "react-shop"`.

- [ ] **Step 2: Configurar Vite, Vitest, Tailwind y el script de test**

- `vite.config.ts`: `defineConfig` importado de `vitest/config`, con `plugins: [react(), tailwindcss()]` y `test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], unstubGlobals: true, restoreMocks: true }`.
- `src/test/setup.ts`: `import '@testing-library/jest-dom/vitest'`, y además `afterEach(() => { cleanup(); localStorage.clear() })`.
- `package.json`: script `"test": "vitest run"`.
- Si `tsc -b` se queja de los tipos de `jest-dom`, agregar `"types": ["@testing-library/jest-dom"]` a `tsconfig.app.json`.
- `src/index.css`: solo `@import "tailwindcss";`.
- `src/App.tsx`: un placeholder mínimo (`<h1>React Shop</h1>`). `src/main.tsx` importa `./index.css`.

- [ ] **Step 3: Escribir el test que falla, `src/format.test.ts`**

```ts
import { describe, it, expect } from 'vitest'
import { formatPrice } from './format'

describe('formatPrice', () => {
  it('formatea en USD con dos decimales', () => {
    expect(formatPrice(549)).toBe('$549.00')
    expect(formatPrice(9.99)).toBe('$9.99')
  })
})
```

- [ ] **Step 4: Correrlo y verificar que falla**

Run: `npx vitest run src/format.test.ts`
Expected: FAIL (no se puede resolver `./format`)

- [ ] **Step 5: Crear `src/types.ts` (tal como está en Interfaces) y `src/format.ts` con `formatPrice`**

- [ ] **Step 6: Verificar tests, build y estilos**

Run: `npm test && npm run build`
Expected: 1 test passed y el build sin errores de TypeScript.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite react-ts con Tailwind, Vitest y tipos base"
```

---

### Task 2: Capa de API REST

**Modelo:** haiku (son funciones chicas con firmas y tests exactos).

**Files:**
- Create: `src/api/client.ts`, `src/api/products.ts`, `src/api/auth.ts`
- Test: `src/api/client.test.ts`

**Interfaces:**
- Consumes: `Product` y `User` de `src/types.ts`.
- Produces:
  - `src/api/client.ts`: `API_URL = 'https://dummyjson.com'`; `request<T>(path: string, init?: RequestInit): Promise<T>`. Si la respuesta no es `ok`, lanza `new Error(body.message ?? \`Error ${status}\`)`; si el body no es JSON, usa `Error ${status}`.
  - `src/api/products.ts`: `getProducts(): Promise<Product[]>` (llama a `GET /products?limit=30` y devuelve `.products`); `getProduct(id: number): Promise<Product>`.
  - `src/api/auth.ts`: `login(username: string, password: string): Promise<{ user: User; token: string }>` (`POST /auth/login` con body JSON y `Content-Type: application/json`; `token` sale de `accessToken`); `getMe(token: string): Promise<User>` (`GET /auth/me` con `Authorization: Bearer ${token}`).

- [ ] **Step 1: Escribir los tests que fallan, `src/api/client.test.ts`**

Usar un helper de test `mockFetch(status: number, body: unknown)` que hace `vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })))`.

- `request devuelve el JSON si la respuesta es ok`: 200 con `{ a: 1 }` resuelve a `{ a: 1 }`, y `fetch` se llama con `'https://dummyjson.com/x'`.
- `request lanza el message de la API si no es ok`: 400 con `{ message: 'Invalid credentials' }` hace que `request('/x')` se rechace con `'Invalid credentials'`.
- `request lanza Error <status> si no hay message`: 404 con `{}` se rechaza con `'Error 404'`.
- `login envía credenciales y mapea accessToken`: 200 con `{ id: 1, username: 'emilys', firstName: 'Emily', accessToken: 'tok' }` hace que `login('emilys', 'emilyspass')` resuelva con `token === 'tok'` y `user.firstName === 'Emily'`. El body enviado, parseado, es `{ username: 'emilys', password: 'emilyspass' }` y el método es `'POST'`.
- `getMe manda el Bearer token`: el header `Authorization` es `'Bearer tok'`.
- `getProducts devuelve el array products`: `{ products: [{ id: 1 }] }` resuelve a `[{ id: 1 }]`, y la URL termina en `/products?limit=30`.

- [ ] **Step 2: Correrlos y verificar que fallan**

Run: `npx vitest run src/api`
Expected: FAIL (los módulos no existen)

- [ ] **Step 3: Implementar `client.ts`, `products.ts` y `auth.ts` según Interfaces**

En `login` y `getMe`, quedarse solo con los campos de `User` en lugar de devolver la respuesta completa.

- [ ] **Step 4: Correr los tests y verificar que pasan**

Run: `npx vitest run src/api`
Expected: 6 passed

- [ ] **Step 5: Commit**

```bash
git add src/api
git commit -m "feat: capa de API REST para DummyJSON"
```

---

### Task 3: Estado global del carrito

**Modelo:** sonnet (lleva un reducer, derivados, persistencia y el caso de error de la Review Focus 1).

**Files:**
- Create: `src/context/CartContext.tsx`
- Test: `src/context/cartReducer.test.ts`, `src/context/CartContext.test.tsx`

**Interfaces:**
- Consumes: `Product` y `CartItem` de `src/types.ts`.
- Produces (todo exportado desde `src/context/CartContext.tsx`):
  - `type CartState = { items: CartItem[] }`
  - `type CartAction = { type: 'ADD_ITEM'; product: Product } | { type: 'REMOVE_ITEM'; id: number } | { type: 'UPDATE_QUANTITY'; id: number; quantity: number } | { type: 'CLEAR' }`
  - `cartReducer(state: CartState, action: CartAction): CartState`. Es puro y nunca muta el estado. `ADD_ITEM` guarda solo `id`, `title`, `price` y `thumbnail` con `quantity: 1`; si el producto ya existe, suma 1. `UPDATE_QUANTITY` con `quantity < 1` elimina el ítem.
  - `CartProvider({ children }: { children: ReactNode })`: estado inicial leído de `localStorage['react-shop:cart']` (si el JSON es inválido o no es un array, `[]`); guarda en cada cambio con `useEffect`.
  - `useCart(): { items: CartItem[]; totalItems: number; totalPrice: number; addItem(product: Product): void; removeItem(id: number): void; updateQuantity(id: number, quantity: number): void; clear(): void }`. Lanza `Error('useCart debe usarse dentro de CartProvider')` fuera del provider. `totalItems` y `totalPrice` se calculan desde `items` y no se guardan en el estado.

- [ ] **Step 1: Escribir los tests del reducer, `cartReducer.test.ts`**

Fixture: `const phone: Product = { id: 1, title: 'iPhone 9', description: 'd', price: 549, thumbnail: 't.jpg', images: [] }`.

- `ADD_ITEM agrega un producto nuevo con quantity 1`: el resultado es `[{ id: 1, title: 'iPhone 9', price: 549, thumbnail: 't.jpg', quantity: 1 }]`, con `toEqual`, así que no hay `description` ni `images`.
- `ADD_ITEM repetido suma 1 a quantity`: quantity queda en 2 y sigue habiendo 1 ítem.
- `UPDATE_QUANTITY cambia la cantidad`: con 5, quantity es 5.
- `UPDATE_QUANTITY con 0 elimina el ítem`: items queda `[]`.
- `REMOVE_ITEM elimina por id`.
- `CLEAR vacía el carrito`.
- `no muta el estado anterior`: el `state` original sigue igual después de `ADD_ITEM`.

- [ ] **Step 2: Escribir los tests del provider, `CartContext.test.tsx`**

Usar un componente de prueba que muestra `totalItems` y `totalPrice` y tiene un botón que llama a `addItem(phone)`.

- `calcula totalItems y totalPrice`: dos clicks muestran `2` y `1098`.
- `persiste en localStorage`: después de un click, `JSON.parse(localStorage.getItem('react-shop:cart')!)` tiene largo 1.
- `carga el carrito guardado`: con `localStorage` precargado con 1 ítem de quantity 3, `totalItems` es 3.
- `carrito corrupto arranca vacío`: con `localStorage.setItem('react-shop:cart', '{no json')`, el render no lanza error y `totalItems` es 0.
- `useCart fuera del provider lanza error`: `expect(() => render(<Probe />)).toThrow('useCart debe usarse dentro de CartProvider')` (silenciar `console.error` con `vi.spyOn`).

- [ ] **Step 3: Correrlos y verificar que fallan**

Run: `npx vitest run src/context`
Expected: FAIL (el módulo no existe)

- [ ] **Step 4: Implementar `src/context/CartContext.tsx` según Interfaces**

Usar `useReducer(cartReducer, undefined, loadCart)`. Envolver el `switch` en un chequeo de exhaustividad (`const _exhaustive: never = action`) para que TypeScript avise si falta un `case`.

- [ ] **Step 5: Correr los tests y verificar que pasan**

Run: `npx vitest run src/context`
Expected: 12 passed

- [ ] **Step 6: Commit**

```bash
git add src/context
git commit -m "feat: CartContext con useReducer y persistencia"
```

---

### Task 4: Autenticación global y ruta protegida

**Modelo:** sonnet (mezcla efecto asíncrono al montar, estados y redirecciones).

**Files:**
- Create: `src/context/AuthContext.tsx`, `src/components/ProtectedRoute.tsx`
- Test: `src/context/AuthContext.test.tsx`, `src/components/ProtectedRoute.test.tsx`

**Interfaces:**
- Consumes: `login` y `getMe` de `src/api/auth.ts`, y `User`.
- Produces:
  - `src/context/AuthContext.tsx`:
    - `type AuthStatus = 'checking' | 'authenticated' | 'anonymous'`
    - `type AuthState = { user: User | null; token: string | null; status: AuthStatus }`
    - `type AuthAction = { type: 'LOGIN_SUCCESS'; user: User; token: string } | { type: 'LOGOUT' } | { type: 'RESTORE_DONE' }`. `RESTORE_DONE` significa que no había token y el estado pasa a `anonymous`.
    - `authReducer(state: AuthState, action: AuthAction): AuthState`
    - `AuthProvider({ children })`: el estado inicial siempre es `{ user: null, token: null, status: 'checking' }`. Al montar lee `localStorage['react-shop:token']`. Si no hay token, despacha `RESTORE_DONE`. Si hay token, llama a `getMe`: si resuelve, despacha `LOGIN_SUCCESS`; si rechaza, borra el token y despacha `LOGOUT`.
    - `useAuth(): { user: User | null; status: AuthStatus; login(username: string, password: string): Promise<void>; logout(): void }`. `login` guarda el token y despacha `LOGIN_SUCCESS`; si la API falla, **re-lanza** el `Error` para que el formulario muestre el mensaje. `logout` borra solo el token, nunca el carrito. Fuera del provider lanza `Error('useAuth debe usarse dentro de AuthProvider')`.
  - `src/components/ProtectedRoute.tsx`: `ProtectedRoute({ children }: { children: ReactNode })`. Con `checking` muestra `Cargando…`; con `anonymous` hace `<Navigate to="/login" replace state={{ from: location }} />`; con `authenticated` muestra `children`.

- [ ] **Step 1: Escribir los tests de `AuthContext.test.tsx`**

Mockear el módulo `../api/auth` con `vi.mock` y configurar cada mock dentro de su test con `vi.mocked(getMe).mockResolvedValue(...)`. Usar un componente de prueba que muestra `status` y `user?.firstName` y tiene botones "login" (que llama a `login('emilys','emilyspass')` y atrapa el error en un `<p>`) y "logout".

- `login exitoso guarda token y usuario`: con `login` mockeado resolviendo `{ user: emily, token: 'tok' }`, se muestra `authenticated` y `Emily`, y `localStorage.getItem('react-shop:token')` es `'tok'`.
- `login fallido muestra el error y sigue anónimo`: con el mock rechazando `new Error('Invalid credentials')`, el texto `Invalid credentials` es visible y el status es `anonymous`.
- `token válido en localStorage restaura la sesión`: con el token precargado y `getMe` resolviendo `emily`, primero se ve `checking` y después `authenticated`.
- `token inválido en /auth/me deja la sesión anónima`: con `getMe` rechazando, el status termina en `anonymous` y el token es `null`.
- `logout borra el token y conserva el carrito`: con `react-shop:cart` precargado y después de login + logout, el token es `null`, `react-shop:cart` sigue igual y el status es `anonymous`.

- [ ] **Step 2: Escribir los tests de `ProtectedRoute.test.tsx`**

Renderizar con `MemoryRouter initialEntries={['/cart']}` y dos rutas, `/cart` (envuelta en `ProtectedRoute`, con el contenido "Carrito") y `/login` ("Login page"), dentro de `AuthProvider` con `../api/auth` mockeado.

- `redirige a /login sin sesión`: "Login page" es visible.
- `muestra el contenido con sesión`: con el token precargado y `getMe` resolviendo, se ve `Cargando…` primero, después "Carrito", y "Login page" no aparece nunca.

- [ ] **Step 3: Correrlos y verificar que fallan**

Run: `npx vitest run src/context/AuthContext.test.tsx src/components/ProtectedRoute.test.tsx`
Expected: FAIL

- [ ] **Step 4: Implementar `AuthContext.tsx` y `ProtectedRoute.tsx` según Interfaces**

En el efecto de montaje, ignorar la respuesta si el componente ya se desmontó (flag `cancelled` en el cleanup).

- [ ] **Step 5: Correr los tests y verificar que pasan**

Run: `npx vitest run src/context src/components`
Expected: todos passed (incluidos los de la Task 3)

- [ ] **Step 6: Commit**

```bash
git add src/context src/components
git commit -m "feat: AuthContext con useReducer y ProtectedRoute"
```

---

### Task 5: Login

**Modelo:** haiku (formulario controlado con props y tests exactos).

**Files:**
- Create: `src/components/LoginForm.tsx`, `src/pages/LoginPage.tsx`
- Test: `src/components/LoginForm.test.tsx`

**Interfaces:**
- Consumes: `useAuth()` de la Task 4.
- Produces:
  - `LoginForm({ onSubmit }: { onSubmit(username: string, password: string): Promise<void> })`. Inputs con `<label>` "Usuario" y "Contraseña" (type password) y un botón "Iniciar sesión". Mientras `onSubmit` está pendiente, el botón queda `disabled` y dice "Ingresando…". Si `onSubmit` rechaza, muestra `error.message` en un elemento con `role="alert"`.
  - `LoginPage()`: si `status === 'authenticated'`, renderiza `<Navigate to={from} replace />`, donde `from = location.state?.from?.pathname ?? '/'`. Si no, renderiza `<LoginForm onSubmit={login} />` y una línea de ayuda con el usuario de prueba `emilys` / `emilyspass`. No navega imperativamente: el `Navigate` declarativo cubre tanto "ya tenía sesión" como "acabo de entrar".

- [ ] **Step 1: Escribir los tests que fallan, `LoginForm.test.tsx`** (con `userEvent`)

- `envía usuario y contraseña`: escribe `emilys` / `emilyspass`, hace click en "Iniciar sesión" y espera `onSubmit` llamado con `('emilys', 'emilyspass')`.
- `muestra error si el login falla`: con `onSubmit` rechazando `new Error('Invalid credentials')`, `findByRole('alert')` tiene el texto `Invalid credentials`.
- `deshabilita el botón mientras carga`: con `onSubmit` devolviendo una promesa que no se resuelve, el botón queda `toBeDisabled()` después del click.

- [ ] **Step 2: Correrlos y verificar que fallan**

Run: `npx vitest run src/components/LoginForm.test.tsx`
Expected: FAIL

- [ ] **Step 3: Implementar `LoginForm.tsx` y `LoginPage.tsx` según Interfaces**

- [ ] **Step 4: Correr los tests y verificar que pasan**

Run: `npx vitest run src/components/LoginForm.test.tsx`
Expected: 3 passed

- [ ] **Step 5: Commit**

```bash
git add src/components/LoginForm* src/pages/LoginPage.tsx
git commit -m "feat: formulario y página de login"
```

---

### Task 6: Catálogo de productos

**Modelo:** haiku (presentacional, más dos páginas con carga y error).

**Files:**
- Create: `src/components/ProductCard.tsx`, `src/pages/ProductsPage.tsx`, `src/pages/ProductDetailPage.tsx`
- Test: `src/components/ProductCard.test.tsx`, `src/pages/ProductDetailPage.test.tsx`

**Interfaces:**
- Consumes: `getProducts` y `getProduct` (Task 2), `useCart().addItem` (Task 3), `formatPrice` (Task 1).
- Produces:
  - `ProductCard({ product, onAdd }: { product: Product; onAdd(product: Product): void })`: muestra la imagen `thumbnail` (con `alt={title}`), un `Link` a `/products/${id}` con el título, el precio formateado y el botón "Agregar al carrito".
  - `ProductsPage()`: llama a `getProducts()` en un `useEffect` y muestra "Cargando…", luego el mensaje de error o una grilla de `ProductCard` con `onAdd={addItem}`.
  - `ProductDetailPage()`: lee `id` con `useParams` y llama a `getProduct(Number(id))`. Muestra "Cargando…", luego el error o el título, la descripción, el precio, la imagen y el botón "Agregar al carrito".

- [ ] **Step 1: Escribir los tests que fallan**

`ProductCard.test.tsx` (dentro de `MemoryRouter`):
- `muestra título y precio`: `iPhone 9` y `$549.00` están visibles.
- `Agregar llama a onAdd con el producto`: el click en "Agregar al carrito" llama a `onAdd` con el objeto `phone`.

`ProductDetailPage.test.tsx` (con `vi.mock('../api/products')`, `MemoryRouter initialEntries={['/products/99999']}`, `Route path="/products/:id"` y `CartProvider`):
- `muestra el error si el producto no existe`: con `getProduct` rechazando `new Error('Product with id \'99999\' not found')`, ese texto aparece en pantalla.
- `muestra el producto`: con `getProduct` resolviendo `phone`, se ven `iPhone 9` y `$549.00`, y `getProduct` se llamó con `99999`.

- [ ] **Step 2: Correrlos y verificar que fallan**

Run: `npx vitest run src/components/ProductCard.test.tsx src/pages`
Expected: FAIL

- [ ] **Step 3: Implementar `ProductCard`, `ProductsPage` y `ProductDetailPage` según Interfaces**

En los dos efectos de carga, ignorar la respuesta si el componente se desmontó (flag `cancelled`).

- [ ] **Step 4: Correr los tests y verificar que pasan**

Run: `npx vitest run src/components/ProductCard.test.tsx src/pages`
Expected: 4 passed

- [ ] **Step 5: Commit**

```bash
git add src/components/ProductCard* src/pages
git commit -m "feat: listado y detalle de productos"
```

---

### Task 7: Página del carrito

**Modelo:** haiku (UI sobre el `useCart` ya testeado).

**Files:**
- Create: `src/components/CartItem.tsx`, `src/pages/CartPage.tsx`
- Test: `src/pages/CartPage.test.tsx`

**Interfaces:**
- Consumes: `useCart()` (Task 3), `formatPrice`, el tipo `CartItem` (importarlo como `type CartItem as CartItemData` para no chocar con el nombre del componente).
- Produces:
  - `CartItem({ item, onRemove, onQuantityChange }: { item: CartItemData; onRemove(id: number): void; onQuantityChange(id: number, quantity: number): void })`: muestra el título, el precio unitario, botones "−" y "+" (con `aria-label` "Restar uno" y "Sumar uno") con la cantidad en medio, el subtotal y el botón "Eliminar". Sin input de cantidad: "−" en 1 elimina el ítem, porque lo resuelve el reducer.
  - `CartPage()`: con el carrito vacío y sin compra, muestra "Tu carrito está vacío" y un link a `/`. Si no, muestra la lista de `CartItem`, "Total: {formatPrice(totalPrice)}" y los botones "Vaciar" y "Finalizar compra". "Finalizar compra" llama a `clear()` y muestra "¡Gracias por tu compra!" (estado local `purchased`).

- [ ] **Step 1: Escribir los tests que fallan, `CartPage.test.tsx`**

Renderizar dentro de `MemoryRouter` + `CartProvider`, con `localStorage['react-shop:cart']` precargado con `[{ id: 1, title: 'iPhone 9', price: 549, thumbnail: 't', quantity: 2 }, { id: 2, title: 'Mascara', price: 9.99, thumbnail: 't', quantity: 1 }]`.

- `muestra ítems y total correcto`: se ven `iPhone 9` y `Mascara`, y `Total: $1,107.99`.
- `mensaje de carrito vacío`: sin precarga, se ve `Tu carrito está vacío`.
- `Eliminar quita el ítem`: el click en el primer "Eliminar" saca `iPhone 9` y el total pasa a `$9.99`.
- `Sumar uno actualiza el total`: el click en el primer "Sumar uno" deja el total en `$1,656.99`.
- `Finalizar compra vacía el carrito`: se ve `¡Gracias por tu compra!` y `react-shop:cart` queda en `[]`.

- [ ] **Step 2: Correrlos y verificar que fallan**

Run: `npx vitest run src/pages/CartPage.test.tsx`
Expected: FAIL

- [ ] **Step 3: Implementar `CartItem.tsx` y `CartPage.tsx` según Interfaces**

- [ ] **Step 4: Correr los tests y verificar que pasan**

Run: `npx vitest run src/pages/CartPage.test.tsx`
Expected: 5 passed

- [ ] **Step 5: Commit**

```bash
git add src/components/CartItem.tsx src/pages/CartPage*
git commit -m "feat: página del carrito"
```

---

### Task 8: Navbar, rutas y verificación en el navegador

**Modelo:** sonnet (une todo y requiere probar la app real).

**Files:**
- Create: `src/components/Navbar.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`
- Test: `src/components/Navbar.test.tsx`

**Interfaces:**
- Consumes: todo lo anterior.
- Produces:
  - `Navbar()`: un `Link` "React Shop" a `/`, un `Link` a `/cart` con "🛒 {totalItems}" (con `aria-label="Carrito"`) y, según `status`, "Hola, {firstName}" con el botón "Cerrar sesión" o un `Link` "Iniciar sesión" a `/login`.
  - `main.tsx`: `<StrictMode><BrowserRouter><AuthProvider><CartProvider><App /></CartProvider></AuthProvider></BrowserRouter></StrictMode>`.
  - `App.tsx`: `<Navbar />` más `<Routes>` con `/`, `/products/:id`, `/login` y `/cart` (envuelta en `<ProtectedRoute>`), y `*` que redirige a `/`.

- [ ] **Step 1: Escribir los tests que fallan, `Navbar.test.tsx`**

Usar `MemoryRouter` + `AuthProvider` + `CartProvider`, con `../api/auth` mockeado.

- `sin sesión muestra Iniciar sesión`.
- `con sesión muestra saludo y Cerrar sesión cierra la sesión`: con el token precargado y `getMe` resolviendo `emily`, se ve `Hola, Emily`; después del click en "Cerrar sesión" aparece "Iniciar sesión".
- `muestra la cantidad del carrito`: con 3 unidades precargadas, el link `Carrito` contiene `3`.

- [ ] **Step 2: Correrlos y verificar que fallan**

Run: `npx vitest run src/components/Navbar.test.tsx`
Expected: FAIL

- [ ] **Step 3: Implementar `Navbar.tsx`, `App.tsx` y `main.tsx` según Interfaces**

- [ ] **Step 4: Correr toda la suite y el build**

Run: `npm test && npm run build && npm run lint`
Expected: todos los tests pasan y el build y el lint quedan sin errores.

- [ ] **Step 5: Verificar en el navegador con `npm run dev`** (esto sí usa la red real)

Recorrido esperado:
1. `/` muestra unos 30 productos con imagen y precio.
2. "Agregar al carrito" suma al contador del navbar.
3. Ir a `/cart` sin sesión redirige a `/login`.
4. Un login con una contraseña mala muestra "Invalid credentials".
5. `emilys` / `emilyspass` vuelve a `/cart` con los ítems.
6. Recargar en `/cart` mantiene la sesión y el carrito.
7. "Finalizar compra" muestra "¡Gracias por tu compra!".
8. "Cerrar sesión" muestra "Iniciar sesión".

- [ ] **Step 6: Commit**

```bash
git add src/components/Navbar* src/App.tsx src/main.tsx
git commit -m "feat: navbar y rutas de la app"
```
