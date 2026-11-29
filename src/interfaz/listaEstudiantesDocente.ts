
import type { EstudianteDocente } from '../docentes/estudianteDocente';
import type { SeccionDocente } from '../docentes/seccionDocente';

export function mostrarListaEstudiantesDocente(
  contenedor: HTMLElement,
  estudiantes: readonly EstudianteDocente[],
  secciones: readonly SeccionDocente[]
): void {
  contenedor.replaceChildren();

  if (estudiantes.length === 0) {
    const mensaje = document.createElement('p');

    mensaje.className = 'docente-lista-vacia';
    mensaje.textContent =
      'Todavía no tienes estudiantes asignados.';

    contenedor.appendChild(mensaje);
    return;
  }

  secciones.forEach((seccion) => {
    const estudiantesSeccion = estudiantes.filter(
      (estudiante) => estudiante.seccion_id === seccion.id
    );

    contenedor.appendChild(
      crearGrupoEstudiantes(seccion, estudiantesSeccion)
    );
  });
}

function crearGrupoEstudiantes(
  seccion: SeccionDocente,
  estudiantes: readonly EstudianteDocente[]
): HTMLElement {
  const grupo = document.createElement('section');
  grupo.className = 'docente-grupo-estudiantes';

  const encabezado = document.createElement('div');
  encabezado.className = 'docente-grupo-encabezado';

  const titulo = document.createElement('h3');
  titulo.className = 'docente-grupo-titulo';
  titulo.textContent =
    `${seccion.grado}.º grado — Sección ${seccion.seccion}`;

  const cantidad = document.createElement('span');
  cantidad.className = 'docente-grupo-cantidad';
  cantidad.textContent = estudiantes.length === 1
    ? '1 estudiante'
    : `${estudiantes.length} estudiantes`;

  encabezado.append(titulo, cantidad);
  grupo.appendChild(encabezado);

  if (estudiantes.length === 0) {
    const mensaje = document.createElement('p');
    mensaje.className = 'docente-lista-vacia';
    mensaje.textContent =
      'Esta sección todavía no tiene estudiantes.';

    grupo.appendChild(mensaje);
    return grupo;
  }

  const lista = document.createElement('div');
  lista.className = 'docente-estudiantes-lista';

  estudiantes.forEach((estudiante) => {
    lista.appendChild(crearTarjetaEstudiante(estudiante));
  });

  grupo.appendChild(lista);

  return grupo;
}

function crearTarjetaEstudiante(
  estudiante: EstudianteDocente
): HTMLElement {
  const tarjeta = document.createElement('article');
  tarjeta.className = 'docente-estudiante';

  const avatar = document.createElement('div');
  avatar.className = 'docente-estudiante-avatar';
  avatar.textContent = obtenerIniciales(estudiante);
  avatar.setAttribute('aria-hidden', 'true');

  const informacion = document.createElement('div');
  informacion.className = 'docente-estudiante-informacion';

  const nombre = document.createElement('h4');
  nombre.textContent =
    `${estudiante.nombres} ${estudiante.apellidos}`;

  const descripcion = document.createElement('p');
  descripcion.textContent = 'Estudiante';

  informacion.append(nombre, descripcion);

  const estado = document.createElement('span');

  estado.className = estudiante.activo
    ? 'docente-estudiante-estado estado-activo'
    : 'docente-estudiante-estado estado-inactivo';

  estado.textContent = estudiante.activo
    ? 'Activo'
    : 'Inactivo';

  tarjeta.append(avatar, informacion, estado);

  return tarjeta;
}

function obtenerIniciales(
  estudiante: EstudianteDocente
): string {
  return (
    estudiante.nombres.trim().charAt(0) +
    estudiante.apellidos.trim().charAt(0)
  ).toUpperCase();
}
