import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FunctionsHttpError } from '@supabase/supabase-js';

const mocks = vi.hoisted(() => ({
  invoke: vi.fn()
}));

vi.mock('../infraestructura/supabase', () => ({
  supabase: {
    functions: {
      invoke: mocks.invoke
    }
  }
}));

import { registrarDocente } from './servicioRegistroDocente';

const datosValidos = {
  nombres: 'Maria',
  apellidos: 'Lopez',
  correo: 'maria@example.com',
  contrasena: 'Prueba123!'
};

const respuestaExitosa = {
  mensaje: 'Docente registrado correctamente',
  docenteId: 'docente-1',
  correo: 'maria@example.com'
};

beforeEach(() => {
  vi.resetAllMocks();

  mocks.invoke.mockResolvedValue({
    data: respuestaExitosa,
    error: null
  });
});

describe('registrarDocente', () => {
  it('registra un docente correctamente', async () => {
    const resultado = await registrarDocente(datosValidos);

    expect(resultado).toEqual(respuestaExitosa);
  });

  it('invoca la Edge Function correspondiente', async () => {
    await registrarDocente(datosValidos);

    expect(mocks.invoke).toHaveBeenCalledWith(
      'registrar-docente',
      { body: datosValidos }
    );
  });

  it('normaliza nombres, apellidos y correo', async () => {
    await registrarDocente({
      ...datosValidos,
      nombres: '  Maria  ',
      apellidos: '  Lopez  ',
      correo: '  MARIA@EXAMPLE.COM  '
    });

    expect(mocks.invoke).toHaveBeenCalledWith(
      'registrar-docente',
      { body: datosValidos }
    );
  });

  it('conserva la contraseña exactamente como fue ingresada', async () => {
    const contrasena = '  Prueba123!  ';

    await registrarDocente({
      ...datosValidos,
      contrasena
    });

    expect(mocks.invoke).toHaveBeenCalledWith(
      'registrar-docente',
      {
        body: {
          ...datosValidos,
          contrasena
        }
      }
    );
  });

  it.each([
    [400, 'Revisa los datos ingresados del docente.'],
    [401, 'Tu sesión no es válida. Inicia sesión nuevamente.'],
    [403, 'No tienes permiso para registrar docentes.'],
    [409, 'El correo electrónico ya está registrado.'],
    [500, 'No se pudo registrar al docente. Inténtalo nuevamente.']
  ] as const)(
    'maneja correctamente el error HTTP %s',
    async (estado, mensaje) => {
      mocks.invoke.mockResolvedValue({
        data: null,
        error: new FunctionsHttpError(
          new Response(null, { status: estado })
        )
      });

      await expect(
        registrarDocente(datosValidos)
      ).rejects.toThrow(mensaje);
    }
  );

  it('maneja errores generales de conexión', async () => {
    mocks.invoke.mockResolvedValue({
      data: null,
      error: new Error('Error de conexión')
    });

    await expect(
      registrarDocente(datosValidos)
    ).rejects.toThrow(
      'No se pudo registrar al docente. Inténtalo nuevamente.'
    );
  });

  it.each([
    null,
    'respuesta inválida',
    {},
    { ...respuestaExitosa, mensaje: 123 },
    { ...respuestaExitosa, docenteId: null },
    { ...respuestaExitosa, correo: false }
  ])(
    'rechaza respuestas inesperadas del servidor',
    async (respuesta) => {
      mocks.invoke.mockResolvedValue({
        data: respuesta,
        error: null
      });

      await expect(
        registrarDocente(datosValidos)
      ).rejects.toThrow(
        'El servidor devolvió una respuesta inesperada.'
      );
    }
  );
});