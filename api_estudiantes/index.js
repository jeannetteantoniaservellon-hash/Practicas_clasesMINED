const express = require('express');
const app = express();

// IMPORTANTE: Middleware para poder recibir JSON en el body (necesario para el PUT)
app.use(express.json());

// Arreglo de ejemplo
const estudiantes = [
    { id: 1, nombre: "Juan Perez" },
    { id: 2, nombre: "Maria Garcia" }
];

// Ruta principal
app.get('/', (req, res) => {
    res.send("Hola Mundo, Bienvenidos a mi API Estudiantes");
});

// Obtener todos los estudiantes (GET)
app.get('/estudiantes', (req, res) => {
    res.status(200).json(estudiantes);
});

// Obtener un estudiante por ID (GET)
app.get('/estudiantes/:estudianteId', (req, res) => {
    const id = Number(req.params.estudianteId); 
    const encontrar_estudiante = estudiantes.find(estudiante => estudiante.id === id);

    if(!encontrar_estudiante){
        return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    res.status(200).json(encontrar_estudiante);
});

// Actualizar un estudiante (PUT)
app.put('/estudiantes/:estudianteId', (req, res) => {
    const id = Number(req.params.estudianteId);
    const estudiante = estudiantes.find(e => e.id === id);

    if (!estudiante) {
        return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    if (req.body.nombre) {
        estudiante.nombre = req.body.nombre;
    }

    res.status(200).json({ mensaje: 'Estudiante actualizado', estudiante });
});

// Eliminar un estudiante (DELETE)
app.delete('/estudiantes/:estudianteId', (req, res) => {
    const id = Number(req.params.estudianteId);
    const index = estudiantes.findIndex(e => e.id === id);

    if (index === -1) {
        return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    estudiantes.splice(index, 1);
    res.status(200).json({ mensaje: 'Estudiante eliminado exitosamente' });
});

// Iniciar el servidor
app.listen(3000, () => {
    console.log("Servidor corriendo en http://localhost:3000/");
});

