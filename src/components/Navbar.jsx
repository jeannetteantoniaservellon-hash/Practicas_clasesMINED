export default function Navbar({ vistaActual, setVistaActual }) {
  return (
    <header className="navbar">
      <h2>Gestión de Estudiantes</h2>
      <nav className="navbar-links">
        <button 
          className={vistaActual === 'dashboard' ? 'active' : ''} 
          onClick={() => setVistaActual('dashboard')}
        >
          Dashboard
        </button>

        <button 
          className={vistaActual === 'alumnos' ? 'active' : ''} 
          onClick={() => setVistaActual('alumnos')}
        >
          Alumnos
        </button>
      </nav>
    </header>
  )
}