
import './pantallaLogin.css';

import {
  iniciarSesion,
  iniciarSesionEstudiante,
  cerrarSesion
} from '../autenticacion/servicioAutenticacion';

import type {
  PerfilUsuario
} from '../autenticacion/perfilUsuario';

type TipoAcceso = 'estudiante' | 'docente';

export function mostrarPantallaLogin(
  contenedor: HTMLElement,
  tipoAcceso: TipoAcceso,
  alIniciarSesion: (perfil: PerfilUsuario) => void,
  alVolver: () => void
): void {
  const esEstudiante = tipoAcceso === 'estudiante';

  contenedor.innerHTML = `
    <main class="login-pagina">
      <button
        class="login-volver"
        type="button"
        data-volver
      >
        ← Volver al inicio
      </button>

      <section class="login-tarjeta">
        <div class="login-ilustracion">
          <img
            src="/images/mascota-saludo.png"
            alt="Mascota de LeoContigo"
          />
        </div>

        <div class="login-contenido">
          <span class="login-etiqueta">
            ${esEstudiante
              ? 'Acceso estudiantil'
              : 'Acceso docente'}
          </span>

          <h1>
            ${esEstudiante
              ? '¡Hola, explorador!'
              : '¡Bienvenido a LeoContigo!'}
          </h1>

          <p class="login-descripcion">
            ${esEstudiante
              ? 'Tu próxima aventura te está esperando.'
              : 'Acompaña a tus estudiantes en cada aventura.'}
          </p>

          <form class="login-formulario">
            <div class="login-campo">
              <label for="identificador">
                ${esEstudiante
                  ? 'Nombre de usuario'
                  : 'Correo electrónico'}
              </label>

              <input
                id="identificador"
                name="identificador"
                type="${esEstudiante ? 'text' : 'email'}"
                placeholder="${esEstudiante
                  ? 'Escribe tu usuario'
                  : 'Escribe tu correo electrónico'}"
                autocomplete="username"
                autocapitalize="none"
                spellcheck="false"
                required
              />
            </div>

            <div class="login-campo">
              <label for="contrasena">
                Contraseña
              </label>

              <input
                id="contrasena"
                name="contrasena"
                type="password"
                placeholder="Escribe tu contraseña"
                autocomplete="current-password"
                required
              />
            </div>

            <p
              class="login-mensaje"
              role="alert"
              aria-live="polite"
            ></p>

            <button
              class="login-boton"
              type="submit"
            >
              ${esEstudiante
                ? '¡Comenzar aventura!'
                : 'Iniciar sesión'}
            </button>
          </form>

          <p class="login-ayuda">
            ${esEstudiante
              ? '¿Necesitas ayuda? Pregúntale a tu maestra.'
              : '¿Necesitas ayuda? Contacta al administrador.'}
          </p>
        </div>
      </section>
    </main>
  `;

  contenedor
    .querySelector('[data-volver]')
    ?.addEventListener('click', alVolver);

  configurarFormulario(
    contenedor,
    tipoAcceso,
    alIniciarSesion
  );
}

function configurarFormulario(
  contenedor: HTMLElement,
  tipoAcceso: TipoAcceso,
  alIniciarSesion: (perfil: PerfilUsuario) => void
): void {
  const formulario =
    contenedor.querySelector<HTMLFormElement>(
      '.login-formulario'
    );

  const mensaje =
    contenedor.querySelector<HTMLParagraphElement>(
      '.login-mensaje'
    );

  const boton =
    contenedor.querySelector<HTMLButtonElement>(
      '.login-boton'
    );

  const botonVolver =
    contenedor.querySelector<HTMLButtonElement>(
      '[data-volver]'
    );

  if (!formulario || !mensaje || !boton || !botonVolver) {
    throw new Error(
      'No se encontraron los elementos del formulario.'
    );
  }

  const textoOriginal = boton.textContent;

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    if (boton.disabled) {
      return;
    }

    const datos = new FormData(formulario);

    const identificador =
      String(datos.get('identificador') ?? '');

    const contrasena =
      String(datos.get('contrasena') ?? '');

    mensaje.textContent = '';
    boton.disabled = true;
    botonVolver.disabled = true;
    boton.textContent = 'Ingresando...';

    let perfil: PerfilUsuario;

    try {
      perfil = tipoAcceso === 'estudiante'
        ? await iniciarSesionEstudiante(
            identificador,
            contrasena
          )
        : await iniciarSesion(
            identificador,
            contrasena
          );

      if (
        tipoAcceso === 'docente' &&
        perfil.rol !== 'docente' &&
        perfil.rol !== 'administrador'
      ) {
        await cerrarSesion();

        throw new Error(
          'Esta cuenta no tiene acceso al área docente.'
        );
      }
    } catch (error) {
      mensaje.textContent = error instanceof Error
        ? error.message
        : 'No se pudo iniciar sesión. Intenta nuevamente.';

      return;
    } finally {
      boton.disabled = false;
      botonVolver.disabled = false;
      boton.textContent = textoOriginal;
    }

    alIniciarSesion(perfil);
  });
}
