const LONGITUD_MAXIMA_NOMBRE = 100;
const LONGITUD_MINIMA_CONTRASENA = 8;
const FORMATO_USUARIO = /^[a-z0-9]{4,20}$/;

function esNombreValido(valor: unknown): boolean {
  return (
    typeof valor === "string" &&
    valor.trim().length > 0 &&
    valor.trim().length <= LONGITUD_MAXIMA_NOMBRE
  );
}

export function validarEstudiante(
  datos: unknown
): { valido: boolean } {
  if (typeof datos !== "object" || datos === null) {
    return { valido: false };
  }

  const estudiante = datos as Record<string, unknown>;

  const { nombres, apellidos, usuario, contrasena, seccionId } =
    estudiante;

  if (!esNombreValido(nombres) || !esNombreValido(apellidos)) {
    return { valido: false };
  }

  if (
    typeof usuario !== "string" ||
    !FORMATO_USUARIO.test(usuario.trim().toLowerCase())
  ) {
    return { valido: false };
  }

  if (
    typeof contrasena !== "string" ||
    contrasena.length < LONGITUD_MINIMA_CONTRASENA
  ) {
    return { valido: false };
  }

  if (
    typeof seccionId !== "number" ||
    !Number.isSafeInteger(seccionId) ||
    seccionId <= 0
  ) {
    return { valido: false };
  }

  return { valido: true };
}