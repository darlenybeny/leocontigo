export interface DatosRegistroDocente {
  nombres: string;
  apellidos: string;
  correo: string;
  contrasena: string;
}

const LONGITUD_MAXIMA_NOMBRE = 100;
const LONGITUD_MAXIMA_CORREO = 254;
const LONGITUD_MINIMA_CONTRASENA = 8;
const MAXIMO_BYTES_CONTRASENA = 72;

const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validarNombre(valor: unknown): valor is string {
  return (
    typeof valor === "string" &&
    valor.trim().length > 0 &&
    valor.trim().length <= LONGITUD_MAXIMA_NOMBRE
  );
}

function validarCorreo(valor: unknown): valor is string {
  if (typeof valor !== "string") {
    return false;
  }

  const correo = valor.trim().toLowerCase();

  return (
    correo.length <= LONGITUD_MAXIMA_CORREO &&
    FORMATO_CORREO.test(correo) &&
    !correo.endsWith("@estudiantes.leocontigo.invalid")
  );
}

function validarContrasena(valor: unknown): valor is string {
  return (
    typeof valor === "string" &&
    valor.trim().length >= LONGITUD_MINIMA_CONTRASENA &&
    new TextEncoder().encode(valor).length <=
      MAXIMO_BYTES_CONTRASENA
  );
}

export function validarDocente(
  datos: unknown
): datos is DatosRegistroDocente {
  if (
    typeof datos !== "object" ||
    datos === null ||
    Array.isArray(datos)
  ) {
    return false;
  }

  const registro = datos as Record<string, unknown>;

  return (
    validarNombre(registro.nombres) &&
    validarNombre(registro.apellidos) &&
    validarCorreo(registro.correo) &&
    validarContrasena(registro.contrasena)
  );
}