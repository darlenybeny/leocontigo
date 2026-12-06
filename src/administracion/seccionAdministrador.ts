export interface SeccionAdministrador {
  readonly id: number;
  readonly grado: number;
  readonly seccion: string;
  readonly anio_lectivo: number;
  readonly activa: boolean;
}

export interface DatosSeccion {
  readonly grado: number;
  readonly seccion: string;
  readonly anio_lectivo: number;
}