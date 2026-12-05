export interface DocenteAdministrador {
  readonly id: string;
  readonly nombres: string;
  readonly apellidos: string;
  readonly activo: boolean;
}

export interface DatosDocente {
  nombres: string;
  apellidos: string;
}

export interface DatosRegistroDocente extends DatosDocente {
  correo: string;
  contrasena: string;
}

export interface ResultadoRegistroDocente {
  readonly mensaje: string;
  readonly docenteId: string;
  readonly correo: string;
}