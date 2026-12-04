
export interface IntentoEstudiante {
  readonly lectura_id: string;
  readonly porcentaje: number;
  readonly estrellas: number;
}

export interface ProgresoEstudiante {
  readonly lecturasCompletadas: number;
  readonly estrellasTotales: number;
  readonly comprensionLectora: number;
}

export function calcularProgresoEstudiante(
  intentos: readonly IntentoEstudiante[]
): ProgresoEstudiante {

  const mejoresIntentos = new Map<string, IntentoEstudiante>();

  for (const intento of intentos) {
    const mejorIntento = mejoresIntentos.get(
      intento.lectura_id
    );

    if (
      !mejorIntento ||
      intento.porcentaje > mejorIntento.porcentaje ||
      (
        intento.porcentaje === mejorIntento.porcentaje &&
        intento.estrellas > mejorIntento.estrellas
      )
    ) {
      mejoresIntentos.set(
        intento.lectura_id,
        intento
      );
    }
  }

  const lecturasCompletadas = mejoresIntentos.size;

  let estrellasTotales = 0;
  let sumaPorcentajes = 0;

  for (const intento of mejoresIntentos.values()) {
    estrellasTotales += intento.estrellas;
    sumaPorcentajes += intento.porcentaje;
  }

  const comprensionLectora = lecturasCompletadas === 0
    ? 0
    : Math.round(
        sumaPorcentajes / lecturasCompletadas
      );

  return {
    lecturasCompletadas,
    estrellasTotales,
    comprensionLectora
  };
}
