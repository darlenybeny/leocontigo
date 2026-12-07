export type RolUsuario =
  | 'estudiante'
  | 'docente'
  | 'administrador';

export type RutaAplicacion =
  | '/'
  | '/login'
  | '/estudiante'
  | '/docente'
  | '/admin'
  | '/demo';

export function obtenerRutaPrivada(
  rol: RolUsuario
): RutaAplicacion {
  switch (rol) {
    case 'estudiante':
      return '/estudiante';

    case 'docente':
      return '/docente';

    case 'administrador':
      return '/admin';
  }
}

export function esRutaPrivada(ruta: string): boolean {
  return (
    ruta === '/estudiante' ||
    ruta === '/docente' ||
    ruta === '/admin'
  );
}

export function esRutaConocida(ruta: string): boolean {
  return (
    ruta === '/' ||
    ruta === '/login' ||
    ruta === '/demo' ||
    esRutaPrivada(ruta)
  );
}

export function obtenerTipoAcceso(
  busqueda: string
): 'estudiante' | 'docente' {
  const parametros = new URLSearchParams(busqueda);

  return parametros.get('rol') === 'estudiante'
    ? 'estudiante'
    : 'docente';
}

export function obtenerRutaLogin(
  rol: 'estudiante' | 'docente'
): string {
  return rol === 'estudiante'
    ? '/login?rol=estudiante'
    : '/login';
}

export function actualizarRuta(
  ruta: string,
  reemplazar = false
): void {
  const rutaActual =
    window.location.pathname +
    window.location.search;

  if (rutaActual === ruta) {
    return;
  }

  if (reemplazar) {
    window.history.replaceState(null, '', ruta);
    return;
  }

  window.history.pushState(null, '', ruta);
}