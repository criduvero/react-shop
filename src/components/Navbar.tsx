import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const navLink = 'rounded-full px-3 py-1 transition hover:bg-violet-50 hover:text-violet-600'

export function Navbar() {
  const { user, status, logout } = useAuth()
  const { totalItems } = useCart()

  return (
    <nav className="flex items-center gap-2 border-b border-zinc-200 bg-white px-6 py-3">
      <Link to="/" className="mr-auto text-lg font-bold text-violet-600">React Shop</Link>
      <Link to="/cart" aria-label="Carrito" className={navLink}>🛒 {totalItems}</Link>
      {status === 'authenticated' && (
        <>
          <span className="px-2 text-zinc-600">Hola, {user?.firstName}</span>
          <button onClick={logout} className={navLink}>Cerrar sesión</button>
        </>
      )}
      {status === 'anonymous' && <Link to="/login" className={navLink}>Iniciar sesión</Link>}
    </nav>
  )
}
