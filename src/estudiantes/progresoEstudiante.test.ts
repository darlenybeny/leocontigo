
import { describe, expect, it } from 'vitest';

import {
  calcularProgresoEstudiante
} from './progresoEstudiante';

import type {
  IntentoEstudiante
} from './progresoEstudiante';

describe('calcularProgresoEstudiante', () => {

  it('devuelve progreso inicial cuando no hay intentos', () => {
    expect(
      calcularProgresoEstudiante([])
    ).toEqual({
      lecturasCompletadas: 0,
      estrellasTotales: 0,
      comprensionLectora: 0
    });
  });

  it('calcula el progreso de una lectura completada', () => {
    const intentos: IntentoEstudiante[] = [
      {
        lectura_id: 'lectura-1',
        porcentaje: 100,
        estrellas: 3
      }
    ];

    expect(
      calcularProgresoEstudiante(intentos)
    ).toEqual({
      lecturasCompletadas: 1,
      estrellasTotales: 3,
      comprensionLectora: 100
    });
  });

  it('conserva el mejor intento de una misma lectura', () => {
    const intentos: IntentoEstudiante[] = [
      {
        lectura_id: 'lectura-1',
        porcentaje: 100,
        estrellas: 3
      },
      {
        lectura_id: 'lectura-1',
        porcentaje: 33,
        estrellas: 1
      }
    ];

    expect(
      calcularProgresoEstudiante(intentos)
    ).toEqual({
      lecturasCompletadas: 1,
      estrellasTotales: 3,
      comprensionLectora: 100
    });
  });

  it('actualiza el progreso cuando el estudiante mejora', () => {
    const intentos: IntentoEstudiante[] = [
      {
        lectura_id: 'lectura-1',
        porcentaje: 33,
        estrellas: 1
      },
      {
        lectura_id: 'lectura-1',
        porcentaje: 67,
        estrellas: 2
      }
    ];

    expect(
      calcularProgresoEstudiante(intentos)
    ).toEqual({
      lecturasCompletadas: 1,
      estrellasTotales: 2,
      comprensionLectora: 67
    });
  });

  it('calcula el progreso de diferentes lecturas', () => {
    const intentos: IntentoEstudiante[] = [
      {
        lectura_id: 'lectura-1',
        porcentaje: 100,
        estrellas: 3
      },
      {
        lectura_id: 'lectura-2',
        porcentaje: 60,
        estrellas: 2
      },
      {
        lectura_id: 'lectura-3',
        porcentaje: 20,
        estrellas: 1
      }
    ];

    expect(
      calcularProgresoEstudiante(intentos)
    ).toEqual({
      lecturasCompletadas: 3,
      estrellasTotales: 6,
      comprensionLectora: 60
    });
  });

  it('no acumula estrellas por repetir una lectura', () => {
    const intento: IntentoEstudiante = {
      lectura_id: 'lectura-1',
      porcentaje: 100,
      estrellas: 3
    };

    expect(
      calcularProgresoEstudiante([
        intento,
        intento,
        intento
      ])
    ).toEqual({
      lecturasCompletadas: 1,
      estrellasTotales: 3,
      comprensionLectora: 100
    });
  });

  it('redondea el promedio de comprensión lectora', () => {
    const intentos: IntentoEstudiante[] = [
      {
        lectura_id: 'lectura-1',
        porcentaje: 100,
        estrellas: 3
      },
      {
        lectura_id: 'lectura-2',
        porcentaje: 67,
        estrellas: 2
      }
    ];

    expect(
      calcularProgresoEstudiante(intentos)
    ).toEqual({
      lecturasCompletadas: 2,
      estrellasTotales: 5,
      comprensionLectora: 84
    });
  });

  it('conserva las mejores estrellas cuando el porcentaje coincide', () => {
    const intentos: IntentoEstudiante[] = [
      {
        lectura_id: 'lectura-1',
        porcentaje: 60,
        estrellas: 1
      },
      {
        lectura_id: 'lectura-1',
        porcentaje: 60,
        estrellas: 2
      }
    ];

    expect(
      calcularProgresoEstudiante(intentos)
    ).toEqual({
      lecturasCompletadas: 1,
      estrellasTotales: 2,
      comprensionLectora: 60
    });
  });
});
