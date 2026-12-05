export interface AsignacionDocente {
  readonly docente_id: string;
  readonly seccion_id: number;
  readonly asignado_en: string;
}

export interface DatosAsignacion {
  readonly docente_id: string;
  readonly seccion_id: number;
}