import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  order: vi.fn(),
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
  obtenerDocentesAdministrador,
  actualizarDatosDocente,
  cambiarEstadoDocente
} from './servicioDocentes';

const docentePrueba = {
  id: 'docente-1',
  nombres: 'Maria',
  apellidos: 'Lopez',
  activo: true
};

const datosValidos = {
  nombres: 'Maria',
  apellidos: 'Lopez'
};

beforeEach(() => {
  vi.resetAllMocks();

  mocks.from.mockReturnValue(mocks);
  mocks.select.mockReturnValue(mocks);
  mocks.update.mockReturnValue(mocks);
  mocks.eq.mockReturnValue(mocks);

  mocks.order
    .mockReturnValueOnce(mocks)
    .mockResolvedValueOnce({
      data: [docentePrueba],
      error: null
    });

  mocks.single.mockResolvedValue({
    data: docentePrueba,
    error: null
  });
});

describe('obtenerDocentesAdministrador', () => {
  it('obtiene los docentes existentes', async () => {
    const resultado = await obtenerDocentesAdministrador();

    expect(resultado).toEqual([docentePrueba]);
    expect(mocks.from).toHaveBeenCalledWith('perfiles');
  });

  it('consulta solamente los campos necesarios', async () => {
    await obtenerDocentesAdministrador();

    expect(mocks.select).toHaveBeenCalledWith(
      'id, nombres, apellidos, activo'
    );
  });

  it('filtra exclusivamente los perfiles docentes', async () => {
    await obtenerDocentesAdministrador();

    expect(mocks.eq).toHaveBeenCalledWith('rol', 'docente');
  });

  it('ordena los docentes por apellidos y nombres', async () => {
    await obtenerDocentesAdministrador();

    expect(mocks.order).toHaveBeenNthCalledWith(
      1, 'apellidos', { ascending: true }
    );

    expect(mocks.order).toHaveBeenNthCalledWith(
      2, 'nombres', { ascending: true }
    );
  });

  it('incluye docentes activos e inactivos', async () => {
    const docenteInactivo = {
      ...docentePrueba,
      id: 'docente-2',
      activo: false
    };

    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce(mocks)
      .mockResolvedValueOnce({
        data: [docentePrueba, docenteInactivo],
        error: null
      });

    const resultado = await obtenerDocentesAdministrador();

    expect(resultado).toEqual([
      docentePrueba,
      docenteInactivo
    ]);

    expect(mocks.eq).toHaveBeenCalledTimes(1);
  });

  it('devuelve una lista vacía cuando no hay docentes', async () => {
    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce(mocks)
      .mockResolvedValueOnce({
        data: [],
        error: null
      });

    expect(
      await obtenerDocentesAdministrador()
    ).toEqual([]);
  });

  it('maneja errores de consulta', async () => {
    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce(mocks)
      .mockResolvedValueOnce({
        data: null,
        error: { code: '42501' }
      });

    await expect(
      obtenerDocentesAdministrador()
    ).rejects.toThrow(
      'No se pudieron obtener los docentes.'
    );
  });

  it('rechaza una respuesta sin datos', async () => {
    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce(mocks)
      .mockResolvedValueOnce({
        data: null,
        error: null
      });

    await expect(
      obtenerDocentesAdministrador()
    ).rejects.toThrow(
      'No se pudieron obtener los docentes.'
    );
  });
});

describe('actualizarDatosDocente', () => {
  it('actualiza los nombres y apellidos', async () => {
    const resultado = await actualizarDatosDocente(
      docentePrueba.id,
      datosValidos
    );

    expect(resultado).toEqual(docentePrueba);
    expect(mocks.update).toHaveBeenCalledWith(datosValidos);
    expect(mocks.from).toHaveBeenCalledWith('perfiles');
  });

  it('normaliza los espacios de nombres y apellidos', async () => {
    await actualizarDatosDocente(docentePrueba.id, {
      nombres: '  Maria  ',
      apellidos: '  Lopez  '
    });

    expect(mocks.update).toHaveBeenCalledWith(datosValidos);
  });

  it('filtra por identificador y rol docente', async () => {
    await actualizarDatosDocente(
      docentePrueba.id,
      datosValidos
    );

    expect(mocks.eq).toHaveBeenCalledWith(
      'id', docentePrueba.id
    );

    expect(mocks.eq).toHaveBeenCalledWith(
      'rol', 'docente'
    );
  });

  it.each(['', '   ', 'A'.repeat(101)])(
    'rechaza nombres inválidos: "%s"',
    async (nombres) => {
      await expect(
        actualizarDatosDocente(docentePrueba.id, {
          ...datosValidos,
          nombres
        })
      ).rejects.toThrow(
        'Los nombres y apellidos deben contener entre 1 y 100 caracteres.'
      );

      expect(mocks.from).not.toHaveBeenCalled();
    }
  );

  it.each(['', '   ', 'A'.repeat(101)])(
    'rechaza apellidos inválidos: "%s"',
    async (apellidos) => {
      await expect(
        actualizarDatosDocente(docentePrueba.id, {
          ...datosValidos,
          apellidos
        })
      ).rejects.toThrow(
        'Los nombres y apellidos deben contener entre 1 y 100 caracteres.'
      );

      expect(mocks.from).not.toHaveBeenCalled();
    }
  );

  it('acepta nombres y apellidos de 100 caracteres', async () => {
    const datos = {
      nombres: 'A'.repeat(100),
      apellidos: 'B'.repeat(100)
    };

    await actualizarDatosDocente(docentePrueba.id, datos);

    expect(mocks.update).toHaveBeenCalledWith(datos);
  });

  it('maneja errores de actualización', async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: '42501' }
    });

    await expect(
      actualizarDatosDocente(docentePrueba.id, datosValidos)
    ).rejects.toThrow(
      'No se pudieron actualizar los datos del docente.'
    );
  });

  it('rechaza una actualización sin datos', async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: null
    });

    await expect(
      actualizarDatosDocente(docentePrueba.id, datosValidos)
    ).rejects.toThrow(
      'No se pudieron actualizar los datos del docente.'
    );
  });
});

describe('cambiarEstadoDocente', () => {
  it('desactiva un docente', async () => {
    const desactivado = {
      ...docentePrueba,
      activo: false
    };

    mocks.single.mockResolvedValue({
      data: desactivado,
      error: null
    });

    const resultado = await cambiarEstadoDocente(
      docentePrueba.id,
      false
    );

    expect(resultado).toEqual(desactivado);
    expect(mocks.update).toHaveBeenCalledWith({
      activo: false
    });
  });

  it('reactiva un docente', async () => {
    const resultado = await cambiarEstadoDocente(
      docentePrueba.id,
      true
    );

    expect(resultado.activo).toBe(true);
    expect(mocks.update).toHaveBeenCalledWith({
      activo: true
    });
  });

  it('filtra por identificador y rol docente', async () => {
    await cambiarEstadoDocente(docentePrueba.id, false);

    expect(mocks.from).toHaveBeenCalledWith('perfiles');

    expect(mocks.eq).toHaveBeenCalledWith(
      'id', docentePrueba.id
    );

    expect(mocks.eq).toHaveBeenCalledWith(
      'rol', 'docente'
    );
  });

  it('maneja errores al cambiar el estado', async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: '42501' }
    });

    await expect(
      cambiarEstadoDocente(docentePrueba.id, false)
    ).rejects.toThrow(
      'No se pudo actualizar el estado del docente.'
    );
  });

  it('rechaza un cambio de estado sin datos', async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: null
    });

    await expect(
      cambiarEstadoDocente(docentePrueba.id, false)
    ).rejects.toThrow(
      'No se pudo actualizar el estado del docente.'
    );
  });
});