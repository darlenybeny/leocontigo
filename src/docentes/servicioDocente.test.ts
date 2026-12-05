import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  obtenerSeccionesDocente,
  obtenerEstudiantesDocente,
  obtenerIntentosDocente
} from './servicioDocente';

import type {
  IntentoDocente
} from './seguimientoDocente';
import type { SeccionDocente } from './seccionDocente';
import type { EstudianteDocente } from './estudianteDocente';

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  order: vi.fn()
}));

vi.mock('../infraestructura/supabase', () => ({
  supabase: {
    from: mocks.from
  }
}));

const seccionPrueba: SeccionDocente = {
  id: 4,
  grado: 3,
  seccion: 'A',
  anio_lectivo: 2026,
  activa: true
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

  mocks.order
    .mockReturnValueOnce({
      order: mocks.order
    })
    .mockResolvedValueOnce({
      data: [seccionPrueba],
      error: null
    });
});

describe('obtenerSeccionesDocente', () => {
  it('devuelve las secciones disponibles', async () => {
    const secciones = await obtenerSeccionesDocente();

    expect(secciones).toEqual([seccionPrueba]);
  });

  it('consulta la tabla de secciones', async () => {
    await obtenerSeccionesDocente();

    expect(mocks.from).toHaveBeenCalledWith('secciones');
  });

  it('solicita únicamente los campos necesarios', async () => {
    await obtenerSeccionesDocente();

    expect(mocks.select).toHaveBeenCalledWith(
      'id, grado, seccion, anio_lectivo, activa'
    );
  });

  it('consulta únicamente secciones activas', async () => {
    await obtenerSeccionesDocente();

    expect(mocks.eq).toHaveBeenCalledWith('activa', true);
  });

  it('ordena las secciones por grado y sección', async () => {
    await obtenerSeccionesDocente();

    expect(mocks.order).toHaveBeenNthCalledWith(
      1,
      'grado',
      { ascending: true }
    );

    expect(mocks.order).toHaveBeenNthCalledWith(
      2,
      'seccion',
      { ascending: true }
    );
  });

  it('devuelve una lista vacía cuando no hay secciones', async () => {
    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce({
        order: mocks.order
      })
      .mockResolvedValueOnce({
        data: [],
        error: null
      });

    await expect(
      obtenerSeccionesDocente()
    ).resolves.toEqual([]);
  });

  it('devuelve una lista vacía cuando los datos son nulos', async () => {
    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce({
        order: mocks.order
      })
      .mockResolvedValueOnce({
        data: null,
        error: null
      });

    await expect(
      obtenerSeccionesDocente()
    ).resolves.toEqual([]);
  });

  it('informa cuando ocurre un error en la consulta', async () => {
    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce({
        order: mocks.order
      })
      .mockResolvedValueOnce({
        data: null,
        error: { message: 'Error de conexión' }
      });

    await expect(
      obtenerSeccionesDocente()
    ).rejects.toThrow(
      'No se pudieron obtener las secciones asignadas.'
    );
  });
});

describe('obtenerEstudiantesDocente', () => {
  const estudiantePrueba: EstudianteDocente = {
    id: 'estudiante-prueba',
    nombres: 'Lucas',
    apellidos: 'Prueba',
    seccion_id: 4,
    activo: true
  };

  function simularRespuesta(
    data: EstudianteDocente[] | null,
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
    simularRespuesta([estudiantePrueba]);
  });

  it('devuelve los estudiantes disponibles', async () => {
    const estudiantes = await obtenerEstudiantesDocente();

    expect(estudiantes).toEqual([estudiantePrueba]);
  });

  it('consulta la tabla de perfiles', async () => {
    await obtenerEstudiantesDocente();

    expect(mocks.from).toHaveBeenCalledWith('perfiles');
  });

  it('solicita únicamente los campos necesarios', async () => {
    await obtenerEstudiantesDocente();

    expect(mocks.select).toHaveBeenCalledWith(
      'id, nombres, apellidos, seccion_id, activo'
    );
  });

  it('consulta únicamente perfiles de estudiantes', async () => {
    await obtenerEstudiantesDocente();

    expect(mocks.eq).toHaveBeenCalledWith(
      'rol',
      'estudiante'
    );
  });

  it('ordena los estudiantes por apellidos y nombres', async () => {
    await obtenerEstudiantesDocente();

    expect(mocks.order).toHaveBeenNthCalledWith(
      1,
      'apellidos',
      { ascending: true }
    );

    expect(mocks.order).toHaveBeenNthCalledWith(
      2,
      'nombres',
      { ascending: true }
    );
  });

  it('conserva los estudiantes con cuentas inactivas', async () => {
    const estudianteInactivo: EstudianteDocente = {
      ...estudiantePrueba,
      activo: false
    };

    simularRespuesta([estudianteInactivo]);

    await expect(
      obtenerEstudiantesDocente()
    ).resolves.toEqual([estudianteInactivo]);
  });

  it('devuelve una lista vacía cuando no hay estudiantes', async () => {
    simularRespuesta([]);

    await expect(
      obtenerEstudiantesDocente()
    ).resolves.toEqual([]);
  });

  it('devuelve una lista vacía cuando los datos son nulos', async () => {
    simularRespuesta(null);

    await expect(
      obtenerEstudiantesDocente()
    ).resolves.toEqual([]);
  });

  it('informa cuando ocurre un error en la consulta', async () => {
    simularRespuesta(null, {
      message: 'Error de conexión'
    });

    await expect(
      obtenerEstudiantesDocente()
    ).rejects.toThrow(
      'No se pudieron obtener los estudiantes asignados.'
    );
  });
});


describe('obtenerIntentosDocente', () => {

  const intentoPrueba: IntentoDocente = {
    estudiante_id: 'estudiante-prueba',
    lectura_id: 'lectura-prueba',
    porcentaje: 100,
    estrellas: 3
  };

  beforeEach(() => {
    mocks.select.mockResolvedValue({
      data: [intentoPrueba],
      error: null
    });
  });

  it('devuelve los intentos disponibles', async () => {
    await expect(
      obtenerIntentosDocente()
    ).resolves.toEqual([intentoPrueba]);
  });

  it('consulta la tabla de intentos', async () => {
    await obtenerIntentosDocente();

    expect(mocks.from).toHaveBeenCalledWith(
      'intentos'
    );
  });

  it('solicita únicamente los campos necesarios', async () => {
    await obtenerIntentosDocente();

    expect(mocks.select).toHaveBeenCalledWith(
      'estudiante_id, lectura_id, porcentaje, estrellas'
    );
  });

  it('devuelve una lista vacía cuando no hay datos', async () => {
    mocks.select.mockResolvedValue({
      data: null,
      error: null
    });

    await expect(
      obtenerIntentosDocente()
    ).resolves.toEqual([]);
  });

  it('informa cuando ocurre un error en la consulta', async () => {
    mocks.select.mockResolvedValue({
      data: null,
      error: { message: 'Error de conexión' }
    });

    await expect(
      obtenerIntentosDocente()
    ).rejects.toThrow(
      'No se pudo obtener el progreso de los estudiantes.'
    );
  });

});