
import type { LecturaEstudiante } from './lecturaEstudiante';
import type { ContenidoLectura } from '../lecturas/tipos';

export function adaptarLecturaEstudiante(
  lectura: LecturaEstudiante
): ContenidoLectura {
  return {
    id: lectura.id,
    titulo: lectura.titulo,
    nivel: lectura.nivel,
    imagen: lectura.imagen_url || '/images/mascota-lectora.png',
    contenido: lectura.contenido
      .split(/\r?\n/)
      .map((parrafo) => parrafo.trim())
      .filter((parrafo) => parrafo.length > 0)
  };
}

