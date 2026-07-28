// metodo para obtener estudiantes con axios
export const obtenerEstudiantes = async () => {
    try {
        const response = await axios.get('http://localhost:3000/estudiantes');
        return response.data;
    } catch (error) {
        console.error('Error al obtener estudiantes:', error);
        throw error;
    }
};