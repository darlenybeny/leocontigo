import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  iniciarSesion,
  iniciarSesionEstudiante,
  recuperarSesion,
  cerrarSesion
} from './servicioAutenticacion';

import type { PerfilUsuario } from './perfilUsuario';

const mocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  getSession: vi.fn(),
  getUser: vi.fn(),
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  single: vi.fn()
}));

vi.mock('../infraestructura/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: mocks.signInWithPassword,
      signOut: mocks.signOut,
      getSession: mocks.getSession,
      getUser: mocks.getUser
    },
    from: mocks.from
  }
}));

const perfilValido: PerfilUsuario = {
  id: 'usuario-prueba',
  nombres: 'Usuario',
  apellidos: 'Prueba',
  rol: 'estudiante',
  seccion_id: 4,
  activo: true
};

beforeEach(() => {
  vi.resetAllMocks();

  mocks.signInWithPassword.mockResolvedValue({
    data: {
      user: { id: perfilValido.id }
    },
    error: null
  });

  mocks.from.mockReturnValue({
    select: mocks.select
  });

  mocks.select.mockReturnValue({
    eq: mocks.eq
  });

  mocks.eq.mockReturnValue({
    single: mocks.single
  });

  mocks.single.mockResolvedValue({
    data: perfilValido,
    error: null
  });

  mocks.signOut.mockResolvedValue({
    error: null
  });
});

describe('iniciarSesion', () => {
  it('devuelve el perfil cuando las credenciales son correctas', async () => {
    const perfil = await iniciarSesion(
      'estudiante@example.com',
      'clave-prueba'
    );

    expect(perfil).toEqual(perfilValido);
    expect(mocks.from).toHaveBeenCalledWith('perfiles');
    expect(mocks.eq).toHaveBeenCalledWith(
      'id',
      perfilValido.id
    );
  });

  it('elimina los espacios del correo electrónico', async () => {
    await iniciarSesion(
      ' estudiante@example.com ',
      'clave-prueba'
    );

    expect(mocks.signInWithPassword).toHaveBeenCalledWith({
      email: 'estudiante@example.com',
      password: 'clave-prueba'
    });
  });

  it('rechaza las credenciales incorrectas', async () => {
    mocks.signInWithPassword.mockResolvedValue({
      data: { user: null },
      error: { message: 'Invalid login credentials' }
    });

    await expect(
      iniciarSesion('estudiante@example.com', 'incorrecta')
    ).rejects.toThrow(
      'Credenciales incorrectas o acceso no disponible.'
    );

    expect(mocks.from).not.toHaveBeenCalled();
  });

  it('rechaza el acceso cuando no existe un perfil', async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: null
    });

    await expect(
      iniciarSesion('estudiante@example.com', 'clave-prueba')
    ).rejects.toThrow(
      'No se pudo obtener el perfil del usuario.'
    );

    expect(mocks.signOut).toHaveBeenCalledOnce();
  });

  it('rechaza las cuentas desactivadas', async () => {
    mocks.single.mockResolvedValue({
      data: {
        ...perfilValido,
        activo: false
      },
      error: null
    });

    await expect(
      iniciarSesion('estudiante@example.com', 'clave-prueba')
    ).rejects.toThrow(
      'La cuenta se encuentra desactivada.'
    );

    expect(mocks.signOut).toHaveBeenCalledOnce();
  });

  it('rechaza los perfiles con roles inválidos', async () => {
    mocks.single.mockResolvedValue({
      data: {
        ...perfilValido,
        rol: 'desconocido'
      },
      error: null
    });

    await expect(
      iniciarSesion('estudiante@example.com', 'clave-prueba')
    ).rejects.toThrow(
      'El usuario tiene un rol no válido.'
    );

    expect(mocks.signOut).toHaveBeenCalledOnce();
  });
});

describe('cerrarSesion', () => {
  it('cierra la sesión correctamente', async () => {
    await expect(cerrarSesion()).resolves.toBeUndefined();

    expect(mocks.signOut).toHaveBeenCalledOnce();
  });

  it('informa cuando ocurre un error al cerrar sesión', async () => {
    mocks.signOut.mockResolvedValue({
      error: { message: 'Error de conexión' }
    });

    await expect(cerrarSesion()).rejects.toThrow(
      'No se pudo cerrar la sesión.'
    );
  });
});

describe('iniciarSesionEstudiante', () => {
  it('permite iniciar sesión con un nombre de usuario', async () => {
    const perfil = await iniciarSesionEstudiante(
      'lumi0042',
      'clave-prueba'
    );

    expect(perfil).toEqual(perfilValido);

    expect(mocks.signInWithPassword).toHaveBeenCalledWith({
      email: 'lumi0042@estudiantes.leocontigo.invalid',
      password: 'clave-prueba'
    });
  });

  it('rechaza usuarios con formato inválido', async () => {
    await expect(
      iniciarSesionEstudiante('lumi@42', 'clave-prueba')
    ).rejects.toThrow(
      'El nombre de usuario no es válido.'
    );

    expect(mocks.signInWithPassword).not.toHaveBeenCalled();
  });

  it('rechaza credenciales incorrectas', async () => {
    mocks.signInWithPassword.mockResolvedValue({
      data: { user: null },
      error: { message: 'Invalid login credentials' }
    });

    await expect(
      iniciarSesionEstudiante('lumi0042', 'incorrecta')
    ).rejects.toThrow(
      'Credenciales incorrectas o acceso no disponible.'
    );
  });

  it.each(['docente', 'administrador'])(
    'rechaza una cuenta con rol %s',
    async (rol) => {
      mocks.single.mockResolvedValue({
        data: {
          ...perfilValido,
          rol,
          seccion_id: null
        },
        error: null
      });

      await expect(
        iniciarSesionEstudiante('lumi0042', 'clave-prueba')
      ).rejects.toThrow(
        'Esta cuenta no corresponde a un estudiante.'
      );

      expect(mocks.signOut).toHaveBeenCalledOnce();
    }
  );
});


describe('recuperarSesion', () => {
  beforeEach(() => {
    mocks.getSession.mockResolvedValue({
      data: {
        session: {
          user: { id: perfilValido.id }
        }
      },
      error: null
    });

    mocks.getUser.mockResolvedValue({
      data: {
        user: { id: perfilValido.id }
      },
      error: null
    });
  });

  it('recupera el perfil cuando existe una sesión válida', async () => {
    const perfil = await recuperarSesion();

    expect(perfil).toEqual(perfilValido);
    expect(mocks.getSession).toHaveBeenCalledOnce();
    expect(mocks.getUser).toHaveBeenCalledOnce();
    expect(mocks.eq).toHaveBeenCalledWith(
      'id',
      perfilValido.id
    );
  });

  it('devuelve null cuando no existe una sesión activa', async () => {
    mocks.getSession.mockResolvedValue({
      data: { session: null },
      error: null
    });

    await expect(recuperarSesion()).resolves.toBeNull();

    expect(mocks.getUser).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it('informa cuando no se puede recuperar la sesión', async () => {
    mocks.getSession.mockResolvedValue({
      data: { session: null },
      error: { message: 'Error de sesión' }
    });

    await expect(recuperarSesion()).rejects.toThrow(
      'No se pudo recuperar la sesión.'
    );

    expect(mocks.getUser).not.toHaveBeenCalled();
  });

  it('rechaza una sesión que no puede verificarse', async () => {
    mocks.getUser.mockResolvedValue({
      data: { user: null },
      error: { message: 'Sesión inválida' }
    });

    await expect(recuperarSesion()).rejects.toThrow(
      'No se pudo verificar la sesión.'
    );

    expect(mocks.from).not.toHaveBeenCalled();
  });

  it('rechaza una sesión sin usuario verificado', async () => {
    mocks.getUser.mockResolvedValue({
      data: { user: null },
      error: null
    });

    await expect(recuperarSesion()).rejects.toThrow(
      'No se pudo verificar la sesión.'
    );

    expect(mocks.from).not.toHaveBeenCalled();
  });

  it('rechaza la recuperación cuando no existe un perfil', async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: null
    });

    await expect(recuperarSesion()).rejects.toThrow(
      'No se pudo obtener el perfil del usuario.'
    );
  });

  it('rechaza la recuperación de cuentas desactivadas', async () => {
    mocks.single.mockResolvedValue({
      data: {
        ...perfilValido,
        activo: false
      },
      error: null
    });

    await expect(recuperarSesion()).rejects.toThrow(
      'La cuenta se encuentra desactivada.'
    );
  });

  it('rechaza la recuperación de perfiles con roles inválidos', async () => {
    mocks.single.mockResolvedValue({
      data: {
        ...perfilValido,
        rol: 'desconocido'
      },
      error: null
    });

    await expect(recuperarSesion()).rejects.toThrow(
      'El usuario tiene un rol no válido.'
    );
  });
});
