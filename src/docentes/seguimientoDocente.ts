import {
  calcularProgresoEstudiante
} from '../estudiantes/progresoEstudiante';

import type {
  IntentoEstudiante,
  ProgresoEstudiante
} from '../estudiantes/progresoEstudiante';

import type {
  EstudianteDocente
} from './estudianteDocente';

export interface IntentoDocente extends IntentoEstudiante {
  readonly estudiante_id: string;
}

export interface SeguimientoEstudiante {
  readonly estudiante: EstudianteDocente;
  readonly progreso: ProgresoEstudiante;
}

export interface ResumenSeguimientoDocente {
  readonly totalEstudiantes: number;
  readonly estudiantesParticipantes: number;
  readonly porcentajeParticipacion: number;
  readonly comprensionPromedio: number;
}

export function calcularSeguimientoDocente(
  estudiantes: readonly EstudianteDocente[],
  intentos: readonly IntentoDocente[]
): SeguimientoEstudiante[] {

  const intentosPorEstudiante =
    new Map<string, IntentoDocente[]>();

  for (const intento of intentos) {
    const registrados =
      intentosPorEstudiante.get(intento.estudiante_id) ?? [];

    registrados.push(intento);

    intentosPorEstudiante.set(
      intento.estudiante_id,
      registrados
    );
  }

  return estudiantes.map((estudiante) => ({
    estudiante,
    progreso: calcularProgresoEstudiante(
      intentosPorEstudiante.get(estudiante.id) ?? []
    )
  }));
}

export function calcularResumenSeguimiento(
  seguimiento: readonly SeguimientoEstudiante[]
): ResumenSeguimientoDocente {

  const activos = seguimiento.filter(
    ({ estudiante }) => estudiante.activo
  );

  const participantes = activos.filter(
    ({ progreso }) => progreso.lecturasCompletadas > 0
  );

  const totalEstudiantes = activos.length;
  const estudiantesParticipantes = participantes.length;

  const porcentajeParticipacion = totalEstudiantes === 0
    ? 0
    : Math.round(
        estudiantesParticipantes * 100 / totalEstudiantes
      );

  const sumaComprension = participantes.reduce(
    (total, { progreso }) =>
      total + progreso.comprensionLectora,
    0
  );

  const comprensionPromedio = estudiantesParticipantes === 0
    ? 0
    : Math.round(
        sumaComprension / estudiantesParticipantes
      );

  return {
    totalEstudiantes,
    estudiantesParticipantes,
    porcentajeParticipacion,
    comprensionPromedio
  };
}