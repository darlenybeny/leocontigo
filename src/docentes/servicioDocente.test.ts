import { beforeEach, describe, expect, it, vi } from 'vitest';

import { obtenerSeccionesDocente } from './servicioDocente';
import type { SeccionDocente } from './seccionDocente';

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