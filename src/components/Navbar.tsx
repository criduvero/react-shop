import { LogIn, LogOut, ShoppingCart, Store } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const navLink = 'inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1 transition hover:bg-brand-soft hover:text-brand'

export function Navbar() {
  const { user, status, logout } = useAuth()
  const { totalItems, clear } = useCart()

  return (
    <nav className="flex items-center gap-2 border-b border-zinc-200 bg-white px-6 py-3">
      <Link to="/" className="mr-auto inline-flex items-center gap-2 whitespace-nowrap text-lg font-bold text-brand">
        <Store size={22} /> React Shop
      </Link>
      <Link to="/cart" aria-label="Carrito" className={navLink}>
        <ShoppingCart size={18} /> {totalItems}
      </Link>
      {status === 'authenticated' && (
        <>
          <span className="hidden px-2 text-zinc-600 sm:inline">Hola, {user?.firstName}</span>
          <button onClick={() => { logout(); clear() }}aria-label="Cerrar sesión" className={navLink}>
            <LogOut size={18} /> <span className="hidden sm:inline">Cerrar sesión</span>
          </button>
        </>
      )}
      {status === 'anonymous' && <Link to="/login" aria-label="Iniciar sesión" className={navLink}>
          <LogIn size={18} /> <span className="hidden sm:inline">Iniciar sesión</span>
        </Link>}
    </nav>
  )
}
