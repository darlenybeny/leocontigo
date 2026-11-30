export interface EstudianteDocente {
  readonly id: string;
  readonly nombres: string;
  readonly apellidos: string;
  readonly seccion_id: number;
  readonly activo: boolean;
}