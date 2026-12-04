
export interface PreguntaPublica {
  readonly id: string;
  readonly enunciado: string;
  readonly opciones: readonly string[];
}

export interface Pregunta extends PreguntaPublica {
  readonly respuestaCorrecta: string;
  readonly explicacion: string;
}

export interface ContenidoLectura {
  readonly id: string;
  readonly titulo: string;
  readonly nivel: number;
  readonly contenido: readonly string[];
  readonly imagen: string;
}

export interface LecturaPublica extends ContenidoLectura {
  readonly preguntas: readonly PreguntaPublica[];
}

export interface Lectura extends LecturaPublica {
  readonly preguntas: readonly Pregunta[];
}
