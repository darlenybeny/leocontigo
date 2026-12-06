import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  order: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
  single: vi.fn()
}));

vi.mock('../infraestructura/supabase', () => ({
  supabase: {
    from: mocks.from
  }
}));

import {
  obtenerSeccionesAdministrador,
  crearSeccion,
  actualizarNombreSeccion,
  cambiarEstadoSeccion
} from './servicioSecciones';

const seccionPrueba = {
  id: 4,
  grado: 3,
  seccion: 'A',
  anio_lectivo: 2026,
  activa: true
};

const datosValidos = {
  grado: 3,
  seccion: 'A',
  anio_lectivo: 2026
};

beforeEach(() => {
  vi.resetAllMocks();

  mocks.from.mockReturnValue(mocks);
  mocks.select.mockReturnValue(mocks);
  mocks.insert.mockReturnValue(mocks);
  mocks.update.mockReturnValue(mocks);
  mocks.eq.mockReturnValue(mocks);

  mocks.order
    .mockReturnValueOnce(mocks)
    .mockReturnValueOnce(mocks)
    .mockResolvedValueOnce({
      data: [seccionPrueba],
      error: null
    });

  mocks.single.mockResolvedValue({
    data: seccionPrueba,
    error: null
  });
});

describe('obtenerSeccionesAdministrador', () => {
  it('obtiene las secciones existentes', async () => {
    const resultado = await obtenerSeccionesAdministrador();

    expect(resultado).toEqual([seccionPrueba]);
    expect(mocks.from).toHaveBeenCalledWith('secciones');
  });

  it('ordena las secciones por año, grado y nombre', async () => {
    await obtenerSeccionesAdministrador();

    expect(mocks.order).toHaveBeenNthCalledWith(
      1, 'anio_lectivo', { ascending: false }
    );

    expect(mocks.order).toHaveBeenNthCalledWith(
      2, 'grado', { ascending: true }
    );

    expect(mocks.order).toHaveBeenNthCalledWith(
      3, 'seccion', { ascending: true }
    );
  });

  it('devuelve una lista vacía cuando no hay secciones', async () => {
    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce(mocks)
      .mockReturnValueOnce(mocks)
      .mockResolvedValueOnce({
        data: [],
        error: null
      });

    expect(await obtenerSeccionesAdministrador()).toEqual([]);
  });

  it('maneja errores de consulta', async () => {
    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce(mocks)
      .mockReturnValueOnce(mocks)
      .mockResolvedValueOnce({
        data: null,
        error: { message: 'Error de conexión' }
      });

    await expect(
      obtenerSeccionesAdministrador()
    ).rejects.toThrow('No se pudieron obtener las secciones.');
  });
});

describe('crearSeccion', () => {
  it('crea una sección con datos válidos', async () => {
    const resultado = await crearSeccion(datosValidos);

    expect(resultado).toEqual(seccionPrueba);
    expect(mocks.insert).toHaveBeenCalledWith(datosValidos);
  });

  it('normaliza el nombre de la sección', async () => {
    await crearSeccion({
      ...datosValidos,
      seccion: ' a '
    });

    expect(mocks.insert).toHaveBeenCalledWith(datosValidos);
  });

  it.each([0, 10, 2.5])(
    'rechaza el grado inválido %s',
    async (grado) => {
      await expect(
        crearSeccion({ ...datosValidos, grado })
      ).rejects.toThrow('Selecciona un grado válido.');

      expect(mocks.from).not.toHaveBeenCalled();
    }
  );

  it.each(['', '   ', 'ABCDEFGHIJK'])(
    'rechaza el nombre inválido "%s"',
    async (seccion) => {
      await expect(
        crearSeccion({ ...datosValidos, seccion })
      ).rejects.toThrow(
        'La sección debe tener entre 1 y 10 caracteres.'
      );

      expect(mocks.from).not.toHaveBeenCalled();
    }
  );

  it.each([2025, 2026.5, 32768])(
    'rechaza el año lectivo inválido %s',
    async (anio_lectivo) => {
      await expect(
        crearSeccion({ ...datosValidos, anio_lectivo })
      ).rejects.toThrow('Ingresa un año lectivo válido.');

      expect(mocks.from).not.toHaveBeenCalled();
    }
  );

  it('maneja las secciones duplicadas', async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: '23505' }
    });

    await expect(
      crearSeccion(datosValidos)
    ).rejects.toThrow(
      'Ya existe una sección con ese grado, nombre y año lectivo.'
    );
  });

  it('maneja errores de creación', async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: '42501' }
    });

    await expect(
      crearSeccion(datosValidos)
    ).rejects.toThrow('No se pudo crear la sección.');
  });

  it('rechaza una respuesta sin datos', async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: null
    });

    await expect(
      crearSeccion(datosValidos)
    ).rejects.toThrow('No se pudo crear la sección.');
  });
});

describe('actualizarNombreSeccion', () => {
  it('actualiza únicamente el nombre de la sección', async () => {
    const actualizada = {
      ...seccionPrueba,
      seccion: 'C'
    };

    mocks.single.mockResolvedValue({
      data: actualizada,
      error: null
    });

    const resultado = await actualizarNombreSeccion(4, ' c ');

    expect(resultado).toEqual(actualizada);
    expect(mocks.update).toHaveBeenCalledWith({
      seccion: 'C'
    });

    expect(mocks.eq).toHaveBeenCalledWith('id', 4);
  });

  it('rechaza un nombre vacío', async () => {
    await expect(
      actualizarNombreSeccion(4, ' ')
    ).rejects.toThrow(
      'La sección debe tener entre 1 y 10 caracteres.'
    );

    expect(mocks.from).not.toHaveBeenCalled();
  });

  it('maneja nombres duplicados', async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: '23505' }
    });

    await expect(
      actualizarNombreSeccion(4, 'B')
    ).rejects.toThrow('Ya existe una sección con ese nombre.');
  });

  it('maneja errores de actualización', async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: '42501' }
    });

    await expect(
      actualizarNombreSeccion(4, 'C')
    ).rejects.toThrow('No se pudo actualizar la sección.');
  });
});

describe('cambiarEstadoSeccion', () => {
  it('desactiva una sección', async () => {
    const desactivada = {
      ...seccionPrueba,
      activa: false
    };

    mocks.single.mockResolvedValue({
      data: desactivada,
      error: null
    });

    const resultado = await cambiarEstadoSeccion(4, false);

    expect(resultado).toEqual(desactivada);
    expect(mocks.update).toHaveBeenCalledWith({
      activa: false
    });

    expect(mocks.eq).toHaveBeenCalledWith('id', 4);
  });

  it('reactiva una sección', async () => {
    const resultado = await cambiarEstadoSeccion(4, true);

    expect(resultado.activa).toBe(true);

    expect(mocks.update).toHaveBeenCalledWith({
      activa: true
    });
  });

  it('maneja errores al cambiar el estado', async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: '42501' }
    });

    await expect(
      cambiarEstadoSeccion(4, false)
    ).rejects.toThrow(
      'No se pudo cambiar el estado de la sección.'
    );
  });
});