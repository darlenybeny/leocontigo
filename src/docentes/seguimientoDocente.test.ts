import { describe, expect, it } from 'vitest';

import {
  calcularSeguimientoDocente,
  calcularResumenSeguimiento
} from './seguimientoDocente';

import type {
  IntentoDocente
} from './seguimientoDocente';

import type {
  EstudianteDocente
} from './estudianteDocente';

const luis: EstudianteDocente = {
  id: 'estudiante-1',
  nombres: 'Luis',
  apellidos: 'Prueba',
  seccion_id: 4,
  activo: true
};

const mateo: EstudianteDocente = {
  id: 'estudiante-2',
  nombres: 'Mateo',
  apellidos: 'Prueba',
  seccion_id: 4,
  activo: true
};

const intentos: IntentoDocente[] = [
  {
    estudiante_id: luis.id,
    lectura_id: 'lectura-1',
    porcentaje: 33,
    estrellas: 1
  },
  {
    estudiante_id: luis.id,
    lectura_id: 'lectura-1',
    porcentaje: 100,
    estrellas: 3
  },
  {
    estudiante_id: mateo.id,
    lectura_id: 'lectura-1',
    porcentaje: 67,
    estrellas: 2
  }
];

describe('calcularSeguimientoDocente', () => {

  it('devuelve una lista vacía cuando no hay estudiantes', () => {
    expect(
      calcularSeguimientoDocente([], intentos)
    ).toEqual([]);
  });

  it('incluye a estudiantes que todavía no tienen intentos', () => {
    const seguimiento = calcularSeguimientoDocente(
      [luis],
      []
    );

    expect(seguimiento).toEqual([
      {
        estudiante: luis,
        progreso: {
          lecturasCompletadas: 0,
          estrellasTotales: 0,
          comprensionLectora: 0
        }
      }
    ]);
  });

  it('agrupa correctamente los intentos por estudiante', () => {
    const seguimiento = calcularSeguimientoDocente(
      [luis, mateo],
      intentos
    );

    expect(seguimiento[0]?.progreso.comprensionLectora)
      .toBe(100);

    expect(seguimiento[1]?.progreso.comprensionLectora)
      .toBe(67);
  });

  it('utiliza el mejor intento de cada lectura', () => {
    const seguimiento = calcularSeguimientoDocente(
      [luis],
      intentos
    );

    expect(seguimiento[0]?.progreso).toEqual({
      lecturasCompletadas: 1,
      estrellasTotales: 3,
      comprensionLectora: 100
    });
  });

  it('ignora intentos de estudiantes que no están en la lista', () => {
    const seguimiento = calcularSeguimientoDocente(
      [mateo],
      intentos
    );

    expect(seguimiento).toHaveLength(1);

    expect(seguimiento[0]?.progreso).toEqual({
      lecturasCompletadas: 1,
      estrellasTotales: 2,
      comprensionLectora: 67
    });
  });

});

describe('calcularResumenSeguimiento', () => {

  it('devuelve indicadores en cero cuando no hay estudiantes', () => {
    expect(
      calcularResumenSeguimiento([])
    ).toEqual({
      totalEstudiantes: 0,
      estudiantesParticipantes: 0,
      porcentajeParticipacion: 0,
      comprensionPromedio: 0
    });
  });

  it('calcula correctamente la participación del grupo', () => {
    const seguimiento = calcularSeguimientoDocente(
      [luis, mateo],
      intentos.filter(
        (intento) => intento.estudiante_id === luis.id
      )
    );

    expect(
      calcularResumenSeguimiento(seguimiento)
    ).toEqual({
      totalEstudiantes: 2,
      estudiantesParticipantes: 1,
      porcentajeParticipacion: 50,
      comprensionPromedio: 100
    });
  });

  it('calcula el promedio de comprensión de los participantes', () => {
    const seguimiento = calcularSeguimientoDocente(
      [luis, mateo],
      intentos
    );

    expect(
      calcularResumenSeguimiento(seguimiento)
    ).toEqual({
      totalEstudiantes: 2,
      estudiantesParticipantes: 2,
      porcentajeParticipacion: 100,
      comprensionPromedio: 84
    });
  });

  it('excluye estudiantes inactivos del resumen general', () => {
    const seguimiento = calcularSeguimientoDocente(
      [
        luis,
        { ...mateo, activo: false }
      ],
      intentos
    );

    expect(
      calcularResumenSeguimiento(seguimiento)
    ).toEqual({
      totalEstudiantes: 1,
      estudiantesParticipantes: 1,
      porcentajeParticipacion: 100,
      comprensionPromedio: 100
    });
  });

  it('distingue una calificación de cero de la falta de participación', () => {
    const seguimiento = calcularSeguimientoDocente(
      [luis, mateo],
      [
        {
          estudiante_id: luis.id,
          lectura_id: 'lectura-1',
          porcentaje: 0,
          estrellas: 1
        }
      ]
    );

    expect(
      calcularResumenSeguimiento(seguimiento)
    ).toEqual({
      totalEstudiantes: 2,
      estudiantesParticipantes: 1,
      porcentajeParticipacion: 50,
      comprensionPromedio: 0
    });
  });

});