# react-shop

Tienda de ejemplo en React: catálogo de productos, detalle, inicio de sesión y carrito protegido. Usa [DummyJSON](https://dummyjson.com) como API.

## Stack

React 19 · TypeScript · Vite · React Router · Tailwind CSS 4 · Vitest + Testing Library · oxlint

## Empezar

```bash
npm install
npm run dev
```

## Scripts

| Comando           | Qué hace                                   |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Servidor de desarrollo                     |
| `npm run build`   | Chequeo de tipos y build de producción     |
| `npm run preview` | Sirve el build localmente                  |
| `npm test`        | Corre los tests una vez                    |
| `npm run lint`    | Lint con oxlint                            |

## Rutas

| Ruta            | Página                                 |
| --------------- | -------------------------------------- |
| `/`             | Listado de productos                   |
| `/products/:id` | Detalle de producto                    |
| `/login`        | Inicio de sesión                       |
| `/cart`         | Carrito (requiere sesión)              |

## Inicio de sesión

El login va contra `POST /auth/login` de DummyJSON, así que sirve cualquier usuario de prueba de [dummyjson.com/users](https://dummyjson.com/users) (por ejemplo `emilys` / `emilyspass`).

El token y el carrito se guardan en `localStorage`; al cerrar sesión se vacía el carrito.

## Estructura

```
src/
  api/         cliente HTTP, auth y productos
  components/  componentes reutilizables
  context/     auth, carrito y toasts (Context + reducer)
  pages/       una página por ruta
  test/        setup de Vitest
```
