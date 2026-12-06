export interface LecturaAdministrador {
  readonly id: string;
  readonly titulo: string;
  readonly descripcion: string;
  readonly contenido: string;
  readonly imagen_url: string | null;
  readonly grado: number;
  readonly nivel: number;
  readonly publicada: boolean;
  readonly creado_en: string;
}

export interface DatosLecturaAdministrador {
  readonly titulo: string;
  readonly descripcion: string;
  readonly contenido: string;
  readonly imagen_url: string | null;
  readonly grado: number;
  readonly nivel: number;
}

export interface DatosPreguntaAdministrador {
  readonly enunciado: string;
  readonly opciones: readonly string[];
  readonly respuesta_correcta: string;
  readonly explicacion: string;
}

export interface PreguntaAdministrador
  extends DatosPreguntaAdministrador {
  readonly id: string;
  readonly orden: number;
}

export interface DetalleLecturaAdministrador {
  readonly lectura: LecturaAdministrador;
  readonly preguntas: readonly PreguntaAdministrador[];
  readonly total_intentos: number;
  readonly editable: boolean;
}
