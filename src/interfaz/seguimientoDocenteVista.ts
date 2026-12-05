import {
  calcularResumenSeguimiento,
  calcularSeguimientoDocente
} from '../docentes/seguimientoDocente';

import type {
  SeguimientoEstudiante
} from '../docentes/seguimientoDocente';

import type {
  EstudianteDocente
} from '../docentes/estudianteDocente';

import type {
  SeccionDocente
} from '../docentes/seccionDocente';

import {
  obtenerIntentosDocente
} from '../docentes/servicioDocente';

export async function cargarSeguimientoDocente(
  contenedor: HTMLElement,
  estudiantes: readonly EstudianteDocente[],
  secciones: readonly SeccionDocente[]
): Promise<void> {

  const espacio = contenedor.querySelector<HTMLElement>(
    '#docente-lista-progreso'
  );

  const indicador = contenedor.querySelector(
    '#docente-progreso-general'
  );

  if (!espacio || !indicador) {
    return;
  }

  espacio.textContent = 'Cargando progreso lector...';
  indicador.textContent = '—';

  try {
    const intentos = estudiantes.length > 0
      ? await obtenerIntentosDocente()
      : [];

    const seguimiento = calcularSeguimientoDocente(
      estudiantes,
      intentos
    );

    const resumen = calcularResumenSeguimiento(
      seguimiento
    );

    indicador.textContent =
      resumen.estudiantesParticipantes > 0
        ? `${resumen.comprensionPromedio}%`
        : '—';

    mostrarSeguimiento(
      espacio,
      seguimiento,
      secciones
    );

  } catch {
    espacio.textContent =
      'No pudimos cargar el progreso lector.';

    const boton = document.createElement('button');

    boton.type = 'button';
    boton.className = 'docente-reintentar';
    boton.textContent = 'Reintentar';

    boton.addEventListener('click', () => {
      void cargarSeguimientoDocente(
        contenedor,
        estudiantes,
        secciones
      );
    });

    espacio.appendChild(boton);
  }
}

function mostrarSeguimiento(
  espacio: HTMLElement,
  seguimiento: readonly SeguimientoEstudiante[],
  secciones: readonly SeccionDocente[]
): void {

  espacio.innerHTML = `
    <div class="docente-progreso-filtro">
      <label for="docente-filtro-seccion">
        Filtrar por sección
      </label>

      <select id="docente-filtro-seccion">
        <option value="todas">Todas mis secciones</option>
      </select>
    </div>

    <div class="docente-progreso-indicadores">

      <article>
        <span>👥 Estudiantes activos</span>
        <strong data-progreso-total>—</strong>
      </article>

      <article>
        <span>📚 Participación</span>
        <strong data-progreso-participacion>—</strong>
      </article>

      <article>
        <span>🎯 Comprensión promedio</span>
        <strong data-progreso-comprension>—</strong>
      </article>

    </div>

    <h3 class="docente-progreso-titulo">
      Rendimiento individual
    </h3>

    <div class="docente-progreso-tabla-contenedor">
      <table class="docente-progreso-tabla"
        aria-label="Rendimiento individual de estudiantes">
        <thead>
          <tr>
            <th scope="col">Estudiante</th>
            <th scope="col">Sección</th>
            <th scope="col">Lecturas</th>
            <th scope="col">Estrellas</th>
            <th scope="col">Comprensión</th>
          </tr>
        </thead>

        <tbody data-progreso-filas></tbody>
      </table>
    </div>

    <p class="docente-progreso-nota">
      Los indicadores generales consideran estudiantes
      activos. La comprensión promedio incluye únicamente
      a quienes han realizado desafíos.
    </p>
  `;

  const filtro = espacio.querySelector<HTMLSelectElement>(
    '#docente-filtro-seccion'
  );

  if (!filtro) {
    return;
  }

  for (const seccion of secciones) {
    const opcion = document.createElement('option');

    opcion.value = String(seccion.id);
    opcion.textContent =
      `${seccion.grado}.º grado — Sección ${seccion.seccion}`;

    filtro.appendChild(opcion);
  }

  const actualizarVista = (): void => {
    const seleccion = filtro.value;

    const resultados = seguimiento.filter(
      ({ estudiante }) =>
        seleccion === 'todas' ||
        String(estudiante.seccion_id) === seleccion
    );

    mostrarIndicadores(espacio, resultados);
    mostrarFilas(espacio, resultados, secciones);
  };

  filtro.addEventListener('change', actualizarVista);

  actualizarVista();
}

function mostrarIndicadores(
  espacio: HTMLElement,
  seguimiento: readonly SeguimientoEstudiante[]
): void {

  const resumen = calcularResumenSeguimiento(
    seguimiento
  );

  const total = espacio.querySelector(
    '[data-progreso-total]'
  );

  const participacion = espacio.querySelector(
    '[data-progreso-participacion]'
  );

  const comprension = espacio.querySelector(
    '[data-progreso-comprension]'
  );

  if (total) {
    total.textContent = String(resumen.totalEstudiantes);
  }

  if (participacion) {
    participacion.textContent =
      `${resumen.porcentajeParticipacion}%`;
  }

  if (comprension) {
    comprension.textContent =
      resumen.estudiantesParticipantes > 0
        ? `${resumen.comprensionPromedio}%`
        : '—';
  }
}

function mostrarFilas(
  espacio: HTMLElement,
  seguimiento: readonly SeguimientoEstudiante[],
  secciones: readonly SeccionDocente[]
): void {

  const cuerpo = espacio.querySelector(
    '[data-progreso-filas]'
  );

  if (!cuerpo) {
    return;
  }

  cuerpo.replaceChildren();

  if (seguimiento.length === 0) {
    const fila = document.createElement('tr');
    const celda = document.createElement('td');

    celda.colSpan = 5;
    celda.textContent =
      'No hay estudiantes en esta sección.';

    celda.className = 'docente-lista-vacia';

    fila.appendChild(celda);
    cuerpo.appendChild(fila);

    return;
  }

  for (const { estudiante, progreso } of seguimiento) {

    const fila = document.createElement('tr');

    const seccion = secciones.find(
      (grupo) => grupo.id === estudiante.seccion_id
    );

    const nombre = document.createElement('td');

    const nombreCompleto = document.createElement('strong');

    nombreCompleto.textContent =
      `${estudiante.nombres} ${estudiante.apellidos}`;

    nombre.appendChild(nombreCompleto);

    if (!estudiante.activo) {
      const estado = document.createElement('small');

      estado.textContent = 'Cuenta inactiva';
      estado.className = 'docente-progreso-inactivo';

      nombre.appendChild(estado);
    }

    fila.appendChild(nombre);

    agregarCelda(
      fila,
      seccion
        ? `${seccion.grado}.º ${seccion.seccion}`
        : '—'
    );

    agregarCelda(
      fila,
      String(progreso.lecturasCompletadas)
    );

    agregarCelda(
      fila,
      `⭐ ${progreso.estrellasTotales}`
    );

    const comprension = document.createElement('td');

    if (progreso.lecturasCompletadas === 0) {
      comprension.textContent = 'Sin intentos';
      comprension.className = 'docente-progreso-sin-intentos';
    } else {
      const porcentaje = document.createElement('strong');

      porcentaje.textContent =
        `${progreso.comprensionLectora}%`;

      const barra = document.createElement('progress');

      barra.max = 100;
      barra.value = progreso.comprensionLectora;

      barra.setAttribute(
        'aria-label',
        'Comprensión lectora'
      );

      comprension.append(porcentaje, barra);
    }

    fila.appendChild(comprension);
    cuerpo.appendChild(fila);
  }
}

function agregarCelda(
  fila: HTMLTableRowElement,
  contenido: string
): void {

  const celda = document.createElement('td');

  celda.textContent = contenido;

  fila.appendChild(celda);
}