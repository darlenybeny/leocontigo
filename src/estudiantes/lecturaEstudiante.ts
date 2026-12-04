
export interface LecturaEstudiante {
  readonly id: string;
  readonly titulo: string;
  readonly descripcion: string;
  readonly contenido: string;
  readonly imagen_url: string | null;
  readonly grado: number;
  readonly nivel: number;
}

export interface PreguntaEstudiante {
  readonly id: string;
  readonly lectura_id: string;
  readonly enunciado: string;
  readonly opciones: readonly string[];
  readonly orden: number;
}

export interface ResultadoDesafioEstudiante {
  readonly intento_id: string;
  readonly puntaje: number;
  readonly total_preguntas: number;
  readonly porcentaje: number;
  readonly estrellas: number;
}
