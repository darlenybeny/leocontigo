const DOMINIO_ESTUDIANTES =
  'estudiantes.leocontigo.invalid';

const FORMATO_USUARIO = /^[a-z0-9]{4,20}$/;

export function convertirUsuarioACorreo(
  usuario: string
): string {
  const usuarioNormalizado =
    usuario.trim().toLowerCase();

  if (!FORMATO_USUARIO.test(usuarioNormalizado)) {
    throw new Error(
      'El nombre de usuario no es válido.'
    );
  }

  return `${usuarioNormalizado}@${DOMINIO_ESTUDIANTES}`;
}