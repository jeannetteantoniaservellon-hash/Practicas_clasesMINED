import { useState, useEffect } from 'react'

export default function DetalleEstudiante({ estudianteId, setVistaActual }) {
  const [estudiante, setEstudiante] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const obtenerDetalle = async () => {
      try {
        const respuesta = await fetch(`http://localhost:3000/estudiantes/${estudianteId}`)
        const datos = await respuesta.json()
        setEstudiante(datos)
      } catch (error) {
        console.error("Error al obtener detalle:", error)
      } finally {
        setCargando(false)
      }
    }

    if (estudianteId) {
      obtenerDetalle()
    }
  }, [estudianteId])

  if (cargando) return <p>Cargando detalle...</p>
  if (!estudiante) return <p>No se encontró la información del estudiante.</p>

  return (
    <section className="pagina">
      <section className="contenido contenido--angosto">
        <button 
          className="boton boton--secundario" 
          onClick={() => setVistaActual('dashboard')}
          style={{ marginBottom: '1rem' }}
        >
          ‹ Volver al listado
        </button>

        <div className="tarjeta">
          <h2>Detalle del Estudiante #{estudiante.id}</h2>
          <hr className="separador" />
          <p><strong>Nombre:</strong> {estudiante.nombre}</p>
          <p><strong>Edad:</strong> {estudiante.edad} años</p>
          <p><strong>Correo:</strong> {estudiante.correo}</p>
        </div>
      </section>
    </section>
  )
}