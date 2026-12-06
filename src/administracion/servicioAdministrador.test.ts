import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  obtenerResumenAdministrador
} from './servicioAdministrador';

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn()
}));

vi.mock('../infraestructura/supabase', () => ({
  supabase: {
    from: mocks.from
  }
}));

type RespuestaConsulta = {
  count: number | null;
  error: { message: string } | null;
};

function respuesta(
  count: number | null,
  error: { message: string } | null = null
): RespuestaConsulta {
  return { count, error };
}

function simularConsultas(
  resultados: RespuestaConsulta[]
): void {
  mocks.from.mockReset();
  mocks.select.mockReset();
  mocks.eq.mockReset();

  resultados.forEach((resultado) => {
    const consulta = Promise.resolve(resultado);

    const constructorConsulta = Object.assign(
      consulta,
      {
        eq: (...argumentos: unknown[]) => {
          mocks.eq(...argumentos);
          return constructorConsulta;
        }
      }
    );

    mocks.from.mockReturnValueOnce({
      select: mocks.select
    });

    mocks.select.mockReturnValueOnce(
      constructorConsulta
    );
  });
}

beforeEach(() => {
  vi.resetAllMocks();

  simularConsultas([
    respuesta(2),
    respuesta(6),
    respuesta(2),
    respuesta(3),
    respuesta(2)
  ]);
});

describe('obtenerResumenAdministrador', () => {

  it('devuelve los indicadores administrativos', async () => {
    await expect(
      obtenerResumenAdministrador()
    ).resolves.toEqual({
      totalDocentes: 2,
      totalEstudiantes: 6,
      totalSecciones: 2,
      totalLecturas: 3,
      lecturasPublicadas: 2
    });
  });

  it('realiza cinco consultas', async () => {
    await obtenerResumenAdministrador();

    expect(mocks.from).toHaveBeenCalledTimes(5);
  });

  it('consulta las tablas correspondientes', async () => {
    await obtenerResumenAdministrador();

    expect(mocks.from.mock.calls).toEqual([
      ['perfiles'],
      ['perfiles'],
      ['secciones'],
      ['lecturas'],
      ['lecturas']
    ]);
  });

  it('solicita conteos sin descargar registros', async () => {
    await obtenerResumenAdministrador();

    expect(mocks.select).toHaveBeenCalledTimes(5);

    for (const llamada of mocks.select.mock.calls) {
      expect(llamada).toEqual([
        'id',
        {
          count: 'exact',
          head: true
        }
      ]);
    }
  });

  it('filtra los perfiles por rol docente y estudiante', async () => {
    await obtenerResumenAdministrador();

    expect(mocks.eq).toHaveBeenCalledWith(
      'rol',
      'docente'
    );

    expect(mocks.eq).toHaveBeenCalledWith(
      'rol',
      'estudiante'
    );
  });

  it('considera únicamente perfiles activos', async () => {
    await obtenerResumenAdministrador();

    const filtrosActivos = mocks.eq.mock.calls.filter(
      ([campo, valor]) =>
        campo === 'activo' && valor === true
    );

    expect(filtrosActivos).toHaveLength(2);
  });

  it('considera únicamente secciones activas', async () => {
    await obtenerResumenAdministrador();

    expect(mocks.eq).toHaveBeenCalledWith(
      'activa',
      true
    );
  });

  it('diferencia las lecturas publicadas', async () => {
    await obtenerResumenAdministrador();

    expect(mocks.eq).toHaveBeenCalledWith(
      'publicada',
      true
    );
  });

  it('devuelve cero cuando no existen registros', async () => {
    simularConsultas([
      respuesta(0),
      respuesta(0),
      respuesta(0),
      respuesta(0),
      respuesta(0)
    ]);

    await expect(
      obtenerResumenAdministrador()
    ).resolves.toEqual({
      totalDocentes: 0,
      totalEstudiantes: 0,
      totalSecciones: 0,
      totalLecturas: 0,
      lecturasPublicadas: 0
    });
  });

  it.each([0, 1, 2, 3, 4])(
    'informa cuando falla la consulta %i',
    async (indice) => {
      const resultados = [
        respuesta(2),
        respuesta(6),
        respuesta(2),
        respuesta(3),
        respuesta(2)
      ];

      resultados[indice] = respuesta(null, {
        message: 'Error de conexión'
      });

      simularConsultas(resultados);

      await expect(
        obtenerResumenAdministrador()
      ).rejects.toThrow(
        'No se pudo obtener el resumen administrativo.'
      );
    }
  );

  it('rechaza conteos nulos aunque no exista un error', async () => {
    simularConsultas([
      respuesta(null),
      respuesta(6),
      respuesta(2),
      respuesta(3),
      respuesta(2)
    ]);

    await expect(
      obtenerResumenAdministrador()
    ).rejects.toThrow(
      'No se pudo obtener el resumen administrativo.'
    );
  });

});