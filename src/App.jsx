import { useState, useEffect } from 'react'
import './assets/css/Global.css'
import './assets/css/Navbar.css'
import './assets/css/ListaEstudiantes.css'
import './assets/css/Registro.css'

import Navbar from './components/Navbar'
import ListaEstudiantes from "./components/ListaEstudiantes"
import RegistroEstudiante from "./components/RegistroEstudiante"

function App() {
  const [vistaActual, setVistaActual] = useState('dashboard')
  const [estudiantes, setEstudiantes] = useState([])
  const [cargando, setCargando] = useState(true)

  // 1. Obtener los estudiantes desde el Backend (Node.js) al cargar la app
  const obtenerEstudiantes = async () => {
    try {
      const respuesta = await fetch('/api/estudiantes') // O tu ruta de API
      const datos = await respuesta.json()
      setEstudiantes(datos)
    } catch (error) {
      console.error('Error al obtener estudiantes:', error)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    obtenerEstudiantes()
  }, [])

  // 2. Función para agregar un nuevo estudiante localmente después del POST al servidor
  const agregarEstudianteLocal = (nuevoEstudiante) => {
    setEstudiantes(prev => [...prev, nuevoEstudiante])
    setVistaActual('dashboard') // Redirige a la lista tras guardar
  }

  return (
    <>
      <Navbar vistaActual={vistaActual} setVistaActual={setVistaActual} />

      <main>
        {vistaActual === 'dashboard' && (
          <ListaEstudiantes 
            estudiantes={estudiantes} 
            cargando={cargando}
            setVistaActual={setVistaActual} 
          />
        )}

        {vistaActual === 'alumnos' && (
          <RegistroEstudiante 
            onEstudianteAgregado={agregarEstudianteLocal}
            setVistaActual={setVistaActual} 
          />
        )}
      </main>
    </>
  )
}

export default App