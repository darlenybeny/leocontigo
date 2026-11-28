import { supabase } from '../infraestructura/supabase';
import type { PerfilUsuario } from './perfilUsuario';
import { convertirUsuarioACorreo } from './identificadorEstudiante';


export async function iniciarSesionEstudiante(
  usuario: string,
  contrasena: string
): Promise<PerfilUsuario> {
  const correo = convertirUsuarioACorreo(usuario);

  const perfil = await iniciarSesion(correo, contrasena);

  if (perfil.rol !== 'estudiante') {
    await cerrarSesion();

    throw new Error(
      'Esta cuenta no corresponde a un estudiante.'
    );
  }

  return perfil;
}

export async function iniciarSesion(
  correo: string,
  contrasena: string
): Promise<PerfilUsuario> {
  const { data, error } =
    await supabase.auth.signInWithPassword({
      email: correo.trim(),
      password: contrasena
    });

  if (error || !data.user) {
    throw new Error('Credenciales incorrectas o acceso no disponible.');
  }

  try {
    return await obtenerPerfil(data.user.id);
  } catch (error) {
    await cerrarSesion();
    throw error;
  }
}

export async function recuperarSesion(): Promise<PerfilUsuario | null> {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error('No se pudo recuperar la sesión.');
  }

  if (!data.session) {
    return null;
  }

  const { data: datosUsuario, error: errorUsuario } =
    await supabase.auth.getUser();

  if (errorUsuario || !datosUsuario.user) {
    throw new Error('No se pudo verificar la sesión.');
  }

  return await obtenerPerfil(datosUsuario.user.id);
}

async function obtenerPerfil(
  usuarioId: string
): Promise<PerfilUsuario> {
  const { data, error } = await supabase
    .from('perfiles')
    .select('id, nombres, apellidos, rol, seccion_id, activo')
    .eq('id', usuarioId)
    .single();

  if (error || !data) {
    throw new Error('No se pudo obtener el perfil del usuario.');
  }

  if (!data.activo) {
    throw new Error('La cuenta se encuentra desactivada.');
  }

  if (
    data.rol !== 'estudiante' &&
    data.rol !== 'docente' &&
    data.rol !== 'administrador'
  ) {
    throw new Error('El usuario tiene un rol no válido.');
  }

  return data;
}

export async function cerrarSesion(): Promise<void> {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error('No se pudo cerrar la sesión.');
  }
}