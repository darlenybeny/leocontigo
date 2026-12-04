
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  obtenerLecturasEstudiante,
  obtenerPreguntasLectura,
  evaluarDesafioEstudiante,
  obtenerProgresoEstudiante
} from './servicioEstudiante';

import type {
  LecturaEstudiante,
  PreguntaEstudiante,
  ResultadoDesafioEstudiante
} from './lecturaEstudiante';

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  order: vi.fn(),
  rpc: vi.fn()
}));

vi.mock('../infraestructura/supabase', () => ({
  supabase: {
    from: mocks.from,
    rpc: mocks.rpc
  }
}));

const lecturaPrueba: LecturaEstudiante = {
  id: 'lectura-prueba',
  titulo: 'Una aventura en el bosque',
  descripcion: 'Una historia sobre la amistad.',
  contenido: 'Mateo salió a explorar el bosque.',
  imagen_url: null,
  grado: 3,
  nivel: 1
};

const preguntaPrueba: PreguntaEstudiante = {
  id: 'pregunta-prueba',
  lectura_id: 'lectura-prueba',
  enunciado: '¿Dónde fue Mateo?',
  opciones: ['Al bosque', 'A la playa', 'A la escuela'],
  orden: 1
};

beforeEach(() => {
  vi.resetAllMocks();

  mocks.from.mockReturnValue({
    select: mocks.select
  });

  mocks.select.mockReturnValue({
    eq: mocks.eq
  });

  mocks.eq.mockReturnValue({
    order: mocks.order
  });
});

describe('obtenerLecturasEstudiante', () => {

  function simularRespuesta(
    data: LecturaEstudiante[] | null,
    error: { message: string } | null = null
  ): void {
    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce({
        order: mocks.order
      })
      .mockResolvedValueOnce({
        data,
        error
      });
  }

  beforeEach(() => {
    simularRespuesta([lecturaPrueba]);
  });

  it('devuelve las lecturas disponibles', async () => {
    const lecturas = await obtenerLecturasEstudiante();

    expect(lecturas).toEqual([lecturaPrueba]);
  });

  it('consulta la tabla de lecturas', async () => {
    await obtenerLecturasEstudiante();

    expect(mocks.from).toHaveBeenCalledWith('lecturas');
  });

  it('solicita únicamente los campos necesarios', async () => {
    await obtenerLecturasEstudiante();

    expect(mocks.select).toHaveBeenCalledWith(
      'id, titulo, descripcion, contenido, imagen_url, grado, nivel'
    );
  });

  it('consulta únicamente lecturas publicadas', async () => {
    await obtenerLecturasEstudiante();

    expect(mocks.eq).toHaveBeenCalledWith(
      'publicada',
      true
    );
  });

  it('ordena las lecturas por nivel y título', async () => {
    await obtenerLecturasEstudiante();

    expect(mocks.order).toHaveBeenNthCalledWith(
      1,
      'nivel',
      { ascending: true }
    );

    expect(mocks.order).toHaveBeenNthCalledWith(
      2,
      'titulo',
      { ascending: true }
    );
  });

  it('devuelve una lista vacía cuando no hay lecturas', async () => {
    simularRespuesta([]);

    await expect(
      obtenerLecturasEstudiante()
    ).resolves.toEqual([]);
  });

  it('devuelve una lista vacía cuando los datos son nulos', async () => {
    simularRespuesta(null);

    await expect(
      obtenerLecturasEstudiante()
    ).resolves.toEqual([]);
  });

  it('informa cuando ocurre un error en la consulta', async () => {
    simularRespuesta(null, {
      message: 'Error de conexión'
    });

    await expect(
      obtenerLecturasEstudiante()
    ).rejects.toThrow(
      'No se pudieron obtener las aventuras disponibles.'
    );
  });
});

describe('obtenerPreguntasLectura', () => {

  function simularRespuesta(
    data: PreguntaEstudiante[] | null,
    error: { message: string } | null = null
  ): void {
    mocks.order.mockReset();

    mocks.order.mockResolvedValueOnce({
      data,
      error
    });
  }

  beforeEach(() => {
    simularRespuesta([preguntaPrueba]);
  });

  it('devuelve las preguntas disponibles', async () => {
    const preguntas = await obtenerPreguntasLectura(
      'lectura-prueba'
    );

    expect(preguntas).toEqual([preguntaPrueba]);
  });

  it('consulta la tabla de preguntas', async () => {
    await obtenerPreguntasLectura('lectura-prueba');

    expect(mocks.from).toHaveBeenCalledWith('preguntas');
  });

  it('solicita únicamente los campos permitidos', async () => {
    await obtenerPreguntasLectura('lectura-prueba');

    expect(mocks.select).toHaveBeenCalledWith(
      'id, lectura_id, enunciado, opciones, orden'
    );
  });

  it('no solicita las respuestas correctas ni explicaciones', async () => {
    await obtenerPreguntasLectura('lectura-prueba');

    const campos = mocks.select.mock.calls[0]?.[0];

    expect(campos).not.toContain('respuesta_correcta');
    expect(campos).not.toContain('explicacion');
  });

  it('filtra las preguntas por la lectura seleccionada', async () => {
    await obtenerPreguntasLectura('lectura-prueba');

    expect(mocks.eq).toHaveBeenCalledWith(
      'lectura_id',
      'lectura-prueba'
    );
  });

  it('ordena las preguntas correctamente', async () => {
    await obtenerPreguntasLectura('lectura-prueba');

    expect(mocks.order).toHaveBeenCalledWith(
      'orden',
      { ascending: true }
    );
  });

  it('devuelve una lista vacía cuando no hay preguntas', async () => {
    simularRespuesta([]);

    await expect(
      obtenerPreguntasLectura('lectura-prueba')
    ).resolves.toEqual([]);
  });

  it('devuelve una lista vacía cuando los datos son nulos', async () => {
    simularRespuesta(null);

    await expect(
      obtenerPreguntasLectura('lectura-prueba')
    ).resolves.toEqual([]);
  });

  it('informa cuando ocurre un error en la consulta', async () => {
    simularRespuesta(null, {
      message: 'Error de conexión'
    });

    await expect(
      obtenerPreguntasLectura('lectura-prueba')
    ).rejects.toThrow(
      'No se pudieron obtener las preguntas de la lectura.'
    );
  });
});


describe('evaluarDesafioEstudiante', () => {

  const lecturaId = 'lectura-prueba';

  const respuestas = {
    'pregunta-1': 'Un colibrí',
    'pregunta-2': 'Una flor marchita',
    'pregunta-3': 'Agua'
  };

  const resultadoPrueba: ResultadoDesafioEstudiante = {
    intento_id: 'intento-prueba',
    puntaje: 3,
    total_preguntas: 3,
    porcentaje: 100,
    estrellas: 3
  };

  beforeEach(() => {
    mocks.rpc.mockResolvedValue({
      data: resultadoPrueba,
      error: null
    });
  });

  it('invoca la RPC con los parámetros correctos', async () => {
    await evaluarDesafioEstudiante(
      lecturaId,
      respuestas
    );

    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith(
      'evaluar_desafio',
      {
        p_lectura_id: lecturaId,
        p_respuestas: respuestas
      }
    );
  });

  it('devuelve el resultado con todas las respuestas correctas', async () => {
    await expect(
      evaluarDesafioEstudiante(lecturaId, respuestas)
    ).resolves.toEqual(resultadoPrueba);
  });

  it.each([
    { puntaje: 2, porcentaje: 67, estrellas: 2 },
    { puntaje: 1, porcentaje: 33, estrellas: 1 },
    { puntaje: 0, porcentaje: 0, estrellas: 1 }
  ])(
    'acepta un resultado de $porcentaje% con $estrellas estrellas',
    async (calificacion) => {
      const resultado = {
        ...resultadoPrueba,
        ...calificacion
      };

      mocks.rpc.mockResolvedValue({
        data: resultado,
        error: null
      });

      await expect(
        evaluarDesafioEstudiante(lecturaId, respuestas)
      ).resolves.toEqual(resultado);
    }
  );

  it('informa cuando Supabase devuelve un error', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: {
        message: 'Error de conexión'
      }
    });

    await expect(
      evaluarDesafioEstudiante(lecturaId, respuestas)
    ).rejects.toThrow(
      'No se pudo confirmar el resultado del desafío.'
    );

    expect(mocks.rpc).toHaveBeenCalledTimes(1);
  });

  it('rechaza una respuesta nula', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: null
    });

    await expect(
      evaluarDesafioEstudiante(lecturaId, respuestas)
    ).rejects.toThrow(
      'No se recibió un resultado válido del desafío.'
    );
  });

  it.each([
    {
      caso: 'puntaje negativo',
      cambios: { puntaje: -1 }
    },
    {
      caso: 'puntaje superior al total',
      cambios: { puntaje: 4 }
    },
    {
      caso: 'puntaje decimal',
      cambios: { puntaje: 2.5 }
    },
    {
      caso: 'total de preguntas igual a cero',
      cambios: { total_preguntas: 0 }
    },
    {
      caso: 'porcentaje incoherente',
      cambios: { porcentaje: 50 }
    },
    {
      caso: 'estrellas incoherentes',
      cambios: { estrellas: 1 }
    },
    {
      caso: 'identificador de intento vacío',
      cambios: { intento_id: '' }
    },
    {
      caso: 'puntaje con tipo incorrecto',
      cambios: { puntaje: '3' }
    }
  ])(
    'rechaza un resultado con $caso',
    async ({ cambios }) => {
      mocks.rpc.mockResolvedValue({
        data: {
          ...resultadoPrueba,
          ...cambios
        },
        error: null
      });

      await expect(
        evaluarDesafioEstudiante(lecturaId, respuestas)
      ).rejects.toThrow(
        'No se recibió un resultado válido del desafío.'
      );
    }
  );
});

describe('obtenerProgresoEstudiante', () => {

  const estudianteId = 'estudiante-prueba';

  beforeEach(() => {
    mocks.eq.mockResolvedValue({
      data: [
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
      ],
      error: null
    });
  });

  it('consulta la tabla de intentos', async () => {
    await obtenerProgresoEstudiante(estudianteId);

    expect(mocks.from).toHaveBeenCalledWith(
      'intentos'
    );
  });

  it('solicita únicamente los campos necesarios', async () => {
    await obtenerProgresoEstudiante(estudianteId);

    expect(mocks.select).toHaveBeenCalledWith(
      'lectura_id, porcentaje, estrellas'
    );
  });

  it('filtra los intentos por estudiante', async () => {
    await obtenerProgresoEstudiante(estudianteId);

    expect(mocks.eq).toHaveBeenCalledWith(
      'estudiante_id',
      estudianteId
    );
  });

  it('devuelve el progreso calculado', async () => {
    await expect(
      obtenerProgresoEstudiante(estudianteId)
    ).resolves.toEqual({
      lecturasCompletadas: 1,
      estrellasTotales: 3,
      comprensionLectora: 100
    });
  });

  it('devuelve progreso inicial cuando no hay intentos', async () => {
    mocks.eq.mockResolvedValue({
      data: [],
      error: null
    });

    await expect(
      obtenerProgresoEstudiante(estudianteId)
    ).resolves.toEqual({
      lecturasCompletadas: 0,
      estrellasTotales: 0,
      comprensionLectora: 0
    });
  });

  it('maneja una respuesta con datos nulos', async () => {
    mocks.eq.mockResolvedValue({
      data: null,
      error: null
    });

    await expect(
      obtenerProgresoEstudiante(estudianteId)
    ).resolves.toEqual({
      lecturasCompletadas: 0,
      estrellasTotales: 0,
      comprensionLectora: 0
    });
  });

  it('informa cuando ocurre un error en la consulta', async () => {
    mocks.eq.mockResolvedValue({
      data: null,
      error: {
        message: 'Error de conexión'
      }
    });

    await expect(
      obtenerProgresoEstudiante(estudianteId)
    ).rejects.toThrow(
      'No se pudo obtener tu progreso lector.'
    );
  });
});
