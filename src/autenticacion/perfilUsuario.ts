export type RolUsuario =
  | 'estudiante'
  | 'docente'
  | 'administrador';

export interface PerfilUsuario {
  readonly id: string;
  readonly nombres: string;
  readonly apellidos: string;
  readonly rol: RolUsuario;
  readonly seccion_id: number | null;
  readonly activo: boolean;
}