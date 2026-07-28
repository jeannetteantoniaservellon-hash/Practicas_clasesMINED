import { useState } from 'react'

export default function RegistroEstudiante({ setVistaActual }) {
    // 1. Estados para los campos del formulario
    const [nombre, setNombre] = useState('')
    const [edad, setEdad] = useState('')
    const [correo, setCorreo] = useState('')
    const [guardando, setGuardando] = useState(false)

    // URL de producción en Railway
    const API_URL = 'https://expressapiestudiantes-production.up.railway.app/api/estudiantes'

    // 2. Función para registrar directamente en la API de Railway (POST)
    const handleSubmit = async (e) => {
        e.preventDefault()
        setGuardando(true)

        try {
            const respuesta = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    nombre: nombre,
                    edad: parseInt(edad, 10),
                    correo: correo
                })
            })

            if (respuesta.ok) {
                alert("¡Estudiante registrado con éxito en Railway!")
                // Redirigir al listado principal
                setVistaActual('dashboard')
            } else {
                alert("Error al intentar registrar el estudiante en la API.")
            }
        } catch (error) {
            console.error("Error al conectar con la API de producción:", error)
            alert("Ocurrió un error de red al intentar guardar.")
        } finally {
            setGuardando(false)
        }
    }

    return (
        <section className="pagina">
            <section className="contenido contenido--angosto">        
                <h1 className="titulo">Registrar Nuevo Estudiante</h1>
                <p className="subtitulo">Completa la información para dar de alta al estudiante.</p>
        
                <form className="tarjeta-formulario" onSubmit={handleSubmit}>
                    <div className="seccion">
                        <span className="seccion__icono" aria-hidden="true">🧑‍🎓</span>
                        <h2 className="seccion__titulo">Datos del Estudiante</h2>
                    </div>
                    <hr className="separador" />
        
                    <div className="campo">
                        <label htmlFor="nombre" className="etiqueta">
                            Nombre Completo <span className="requerido">*</span>
                        </label>
                        <input 
                            id="nombre" 
                            type="text" 
                            className="entrada" 
                            placeholder="Ej. Juan Pérez" 
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            required
                        />
                        <span className="ayuda">Ingresa el nombre tal como figura en el documento oficial.</span>
                    </div>
        
                    <div className="fila">
                        <div className="campo">
                            <label htmlFor="edad" className="etiqueta">
                                Edad <span className="requerido">*</span>
                            </label>
                            <input 
                                id="edad" 
                                type="number" 
                                className="entrada" 
                                placeholder="00" 
                                value={edad}
                                onChange={(e) => setEdad(e.target.value)}
                                required
                            />
                        </div>
            
                        <div className="campo">
                            <label htmlFor="correo" className="etiqueta">
                                Correo Electrónico <span className="requerido">*</span>
                            </label>
                            <input 
                                id="correo" 
                                type="email" 
                                className="entrada" 
                                placeholder="estudiante@ejemplo.com" 
                                value={correo}
                                onChange={(e) => setCorreo(e.target.value)}
                                required
                            />
                        </div>
                    </div>
            
                    <hr className="separador" />
        
                    <div className="acciones">
                        <button 
                            type="submit" 
                            className="boton boton--primario"
                            disabled={guardando}
                        >
                            <span aria-hidden="true">💾</span> {guardando ? 'Guardando en Railway...' : 'Guardar Estudiante'}
                        </button>
                        
                        <button 
                          type="button" 
                          className="boton boton--secundario"
                          onClick={() => setVistaActual('dashboard')}
                          disabled={guardando}
                        >
                          Cancelar
                        </button>
                    </div>
                </form>
            </section>
        </section>
    )
}