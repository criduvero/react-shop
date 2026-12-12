import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export function Navbar() {
  const { user, status, logout } = useAuth()
  const { totalItems } = useCart()

  return (
    <nav className="flex items-center gap-4 border-b border-gray-200 px-6 py-3">
      <Link to="/" className="mr-auto text-lg font-bold">React Shop</Link>
      <Link to="/cart" aria-label="Carrito">🛒 {totalItems}</Link>
      {status === 'authenticated' && (
        <>
          <span>Hola, {user?.firstName}</span>
          <button onClick={logout} className="underline">Cerrar sesión</button>
        </>
      )}
      {status === 'anonymous' && <Link to="/login" className="underline">Iniciar sesión</Link>}
    </nav>
  )
}
