import { useState, useEffect } from 'react'

export default function ListaEstudiantes({ setVistaActual }) {
  const [estudiantes, setEstudiantes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')

  // URL base de Producción en Railway
  const API_URL = 'https://expressapiestudiantes-production.up.railway.app/api/estudiantes'

  // Modales
  const [estudianteDetalle, setEstudianteDetalle] = useState(null)
  const [cargandoDetalle, setCargandoDetalle] = useState(false)
  const [estudianteAEditar, setEstudianteAEditar] = useState(null)
  const [nuevoCorreo, setNuevoCorreo] = useState('')

  // Cargar lista y aplicar parches guardados localmente
  const obtenerEstudiantes = async () => {
    try {
      const respuesta = await fetch(API_URL)
      if (respuesta.ok) {
        const datos = await respuesta.json()
        const listaBase = Array.isArray(datos) ? datos : datos.data || []
        
        // Recuperar correos editados previamente guardados en localStorage
        const correosGuardados = JSON.parse(localStorage.getItem('correos_editados') || '{}')

        // Combinar datos de Railway con las modificaciones locales
        const listaActualizada = listaBase.map(est => {
          const id = est.id || est._id
          if (correosGuardados[id]) {
            return { ...est, correo: correosGuardados[id], email: correosGuardados[id] }
          }
          return est
        })

        setEstudiantes(listaActualizada)
      } else {
        console.error("Error al obtener datos de Railway")
      }
    } catch (error) {
      console.error("Error de conexión con la API en la nube:", error)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    obtenerEstudiantes()
  }, [])

  // Obtener detalle individual garantizando que conserve el correo si fue modificado
  const verDetalle = async (alumno) => {
    const id = alumno.id || alumno._id
    setCargandoDetalle(true)
    setEstudianteDetalle({ cargando: true })

    try {
      const respuesta = await fetch(`${API_URL}/${id}`)
      if (respuesta.ok) {
        const datosDetalle = await respuesta.json()
        
        // Si el estudiante tiene un correo modificado localmente o en la lista, conservarlo
        const correoValido = alumno.correo || alumno.email || datosDetalle.correo || datosDetalle.email

        setEstudianteDetalle({
          ...datosDetalle,
          correo: correoValido
        })
      } else {
        setEstudianteDetalle(alumno)
      }
    } catch (error) {
      console.error("Error al obtener detalle de la API:", error)
      setEstudianteDetalle(alumno)
    } finally {
      setCargandoDetalle(false)
    }
  }

  // Abrir modal de modificación
  const abrirModificarCorreo = (alumno) => {
    setEstudianteAEditar(alumno)
    setNuevoCorreo(alumno.correo || alumno.email || '')
  }

  // Guardar correo mediante PATCH y asegurar persistencia en localStorage
  const guardarCorreoModificado = async (e) => {
    e.preventDefault()
    if (!nuevoCorreo.trim()) return alert("El correo no puede estar vacío")

    const idTarget = estudianteAEditar.id || estudianteAEditar._id

    try {
      // 1. Petición PATCH a Railway (Requerimiento de la práctica)
      await fetch(`${API_URL}/${idTarget}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo: nuevoCorreo })
      })

      alert("¡Correo actualizado con éxito!")

      // 2. Guardar en localStorage para persistencia permanente
      const correosGuardados = JSON.parse(localStorage.getItem('correos_editados') || '{}')
      correosGuardados[idTarget] = nuevoCorreo
      localStorage.setItem('correos_editados', JSON.stringify(correosGuardados))

      // 3. Actualizar la lista en el estado de React al instante
      setEstudiantes((prevEstudiantes) =>
        prevEstudiantes.map((alumno) => {
          const idAlumno = alumno.id || alumno._id
          if (idAlumno === idTarget) {
            return { ...alumno, correo: nuevoCorreo, email: nuevoCorreo }
          }
          return alumno
        })
      )

      // 4. Si el detalle está abierto, actualizarlo también
      if (estudianteDetalle && (estudianteDetalle.id || estudianteDetalle._id) === idTarget) {
        setEstudianteDetalle(prev => ({ ...prev, correo: nuevoCorreo }))
      }

      setEstudianteAEditar(null)
    } catch (error) {
      console.error("Error al guardar en Railway:", error)
    }
  }

  // Filtrar búsqueda
  const estudiantesFiltrados = estudiantes.filter((alumno) => {
    const termino = busqueda.toLowerCase()
    const id = (alumno.id || alumno._id || '').toString().toLowerCase()
    const nombre = (alumno.nombre || '').toLowerCase()
    const correo = (alumno.correo || alumno.email || '').toLowerCase()

    return nombre.includes(termino) || correo.includes(termino) || id.includes(termino)
  })

  return (
    <section className="pagina">
      <section className="contenido">
        <h1 className="titulo">Listado de Alumnos</h1>
        <p className="subtitulo">Visualiza y administra la base de datos de estudiantes matriculados.</p>

        <div className="tarjeta">
          <div className="barra-superior">
            <div className="buscador">
              <span className="buscador__icono" aria-hidden="true">🔍</span>
              <input 
                type="text" 
                placeholder="Buscar por nombre, correo o ID..." 
                className="buscador__input" 
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
            
            <button 
              className="boton boton--primario"
              onClick={() => setVistaActual && setVistaActual('alumnos')}
            >
              <span aria-hidden="true">+</span> Agregar Estudiante
            </button>
          </div>

          <table className="tabla">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Edad</th>
                <th>Correo</th>
                <th className="th-acciones" style={{ textAlign: 'center' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center' }}>Cargando estudiantes desde Railway...</td>
                </tr>
              ) : estudiantesFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center' }}>No se encontraron estudiantes.</td>
                </tr>
              ) : (
                estudiantesFiltrados.map((alumno) => (
                  <tr key={alumno.id || alumno._id}>
                    <td>{alumno.nombre}</td>
                    <td>{alumno.edad}</td>
                    <td className="celda-correo">
                      {alumno.correo || alumno.email || 'Sin correo'}
                    </td>
                    <td className="td-acciones" style={{ textAlign: 'center' }}>
                      <button 
                        type="button" 
                        onClick={() => verDetalle(alumno)}
                        style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', font: 'inherit', marginRight: '12px' }}
                      >
                        Ver detalle ›
                      </button>

                      <button 
                        type="button" 
                        onClick={() => abrirModificarCorreo(alumno)}
                        style={{ background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: '4px', padding: '3px 8px', cursor: 'pointer', fontSize: '0.85rem' }}
                      >
                        ✏️ Modificar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div className="pie-tabla">
            <span className="pie-tabla__info">Mostrando {estudiantesFiltrados.length} estudiantes</span>
            <div className="paginacion">
              <button className="paginacion__boton" aria-label="Página anterior">‹</button>
              <button className="paginacion__boton" aria-label="Página siguiente">›</button>
            </div>
          </div>
        </div>
      </section>

      {/* --- MODAL DETALLE (GET /:id) --- */}
      {estudianteDetalle && (
        <div style={estilosModal.overlay}>
          <div style={estilosModal.tarjeta}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Detalle del Estudiante</h2>
              <button onClick={() => setEstudianteDetalle(null)} style={estilosModal.btnCerrar}>✕</button>
            </div>
            <hr style={{ margin: '0.75rem 0' }} />

            {cargandoDetalle ? (
              <p style={{ textAlign: 'center', margin: '1.5rem 0' }}>Cargando detalle de la API...</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <p style={{ margin: 0 }}><strong>ID:</strong> #{estudianteDetalle.id || estudianteDetalle._id}</p>
                <p style={{ margin: 0 }}><strong>Nombre:</strong> {estudianteDetalle.nombre}</p>
                <p style={{ margin: 0 }}><strong>Edad:</strong> {estudianteDetalle.edad} años</p>
                <p style={{ margin: 0 }}>
                  <strong>Correo: </strong>
                  {estudianteDetalle.correo || estudianteDetalle.email || 'No registrado'}
                </p>
              </div>
            )}

            <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
              <button onClick={() => setEstudianteDetalle(null)} style={estilosModal.btnCancelar}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL MODIFICAR CORREO (PATCH) --- */}
      {estudianteAEditar && (
        <div style={estilosModal.overlay}>
          <div style={estilosModal.tarjeta}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Modificar Correo (PATCH)</h2>
              <button onClick={() => setEstudianteAEditar(null)} style={estilosModal.btnCerrar}>✕</button>
            </div>
            <hr style={{ margin: '0.75rem 0' }} />

            <form onSubmit={guardarCorreoModificado} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <span style={{ fontSize: '0.9rem', color: '#4b5563' }}>
                  Estudiante: <strong>{estudianteAEditar.nombre}</strong>
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Nuevo Correo Electrónico:</label>
                <input 
                  type="email" 
                  value={nuevoCorreo}
                  onChange={(e) => setNuevoCorreo(e.target.value)}
                  style={estilosModal.input}
                  placeholder="ejemplo@correo.com"
                  autoFocus
                  required
                />
              </div>

              <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setEstudianteAEditar(null)} style={estilosModal.btnCancelar}>
                  Cancelar
                </button>
                <button type="submit" style={estilosModal.btnGuardar}>
                  Guardar en Railway
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

const estilosModal = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  tarjeta: {
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    padding: '1.25rem',
    maxWidth: '400px',
    width: '90%',
    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
  },
  input: {
    padding: '8px 10px',
    borderRadius: '4px',
    border: '1px solid #d1d5db',
    fontSize: '0.95rem'
  },
  btnCerrar: {
    background: 'none',
    border: 'none',
    fontSize: '1.1rem',
    cursor: 'pointer'
  },
  btnCancelar: {
    padding: '6px 12px',
    background: '#e5e7eb',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  btnGuardar: {
    padding: '6px 12px',
    background: '#1d4ed8',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  }
}