import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '../infraestructura/supabase';
import { registrarEstudiante } from './servicioRegistroEstudiante';

vi.mock('../infraestructura/supabase', () => ({
  supabase: {
    functions: {
      invoke: vi.fn(),
    },
  },
}));

const datosEstudiante = {
  nombres: 'Mateo Daniel',
  apellidos: 'Perez Lopez',
  usuario: 'mateoprueba',
  contrasena: 'Mateo2026!',
  seccionId: 4,
};

const respuestaExitosa = {
  mensaje: 'Estudiante registrado correctamente',
  estudianteId: 'estudiante-prueba',
  usuario: 'mateoprueba',
};

describe('registrarEstudiante', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('Registra correctamente un estudiante', async () => {
    vi.mocked(supabase.functions.invoke).mockResolvedValue({
      data: respuestaExitosa,
      error: null,
    });

    const resultado = await registrarEstudiante(datosEstudiante);

    expect(resultado).toEqual(respuestaExitosa);

    expect(supabase.functions.invoke).toHaveBeenCalledWith(
      'registrar-estudiante',
      { body: datosEstudiante }
    );
  });

  const casosError = [
    {
      estado: 400,
      mensaje: 'Revisa los datos del estudiante.',
    },
    {
      estado: 401,
      mensaje: 'Debes iniciar sesión nuevamente.',
    },
    {
      estado: 403,
      mensaje: 'No tienes permiso para realizar este registro.',
    },
    {
      estado: 409,
      mensaje: 'El nombre de usuario ya existe.',
    },
    {
      estado: 500,
      mensaje: 'No se pudo registrar al estudiante.',
    },
  ];

  for (const caso of casosError) {
    it(`Controla el error HTTP ${caso.estado}`, async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: null,
        error: new FunctionsHttpError(
          new Response(null, { status: caso.estado })
        ),
      });

      await expect(
        registrarEstudiante(datosEstudiante)
      ).rejects.toThrow(caso.mensaje);
    });
  }

  it('Controla un fallo de conexion', async () => {
    vi.mocked(supabase.functions.invoke).mockResolvedValue({
      data: null,
      error: new Error('Error de conexion'),
    });

    await expect(
      registrarEstudiante(datosEstudiante)
    ).rejects.toThrow(
      'No se pudo registrar al estudiante.'
    );
  });

  it('Rechaza una respuesta inesperada del servidor', async () => {
    vi.mocked(supabase.functions.invoke).mockResolvedValue({
      data: { mensaje: 'Respuesta incompleta' },
      error: null,
    });

    await expect(
      registrarEstudiante(datosEstudiante)
    ).rejects.toThrow(
      'El servidor devolvió una respuesta inesperada.'
    );
  });
});