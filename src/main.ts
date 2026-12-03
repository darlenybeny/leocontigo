
import './style.css';

import { mostrarPantallaInicio } from './interfaz/pantallaInicio';
import { mostrarPantallaLectura } from './interfaz/pantallaLectura';
import { mostrarPantallaDesafio } from './interfaz/pantallaDesafio';
import { mostrarPantallaResultados } from './interfaz/pantallaResultados';
import { mostrarPantallaLogin } from './interfaz/pantallaLogin';
import { mostrarPantallaDocente } from './interfaz/pantallaDocente';
import { mostrarPantallaEstudiante } from './interfaz/pantallaEstudiante';

import type { PerfilUsuario } from './autenticacion/perfilUsuario';
import {
  cerrarSesion,
  recuperarSesion
} from './autenticacion/servicioAutenticacion';

import { lecturaDemostracion } from './lecturas/lecturaDemostracion';

import { calcularPuntaje } from './evaluacion/calcularPuntaje';
import { obtenerResultado } from './evaluacion/obtenerResultado';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('No se encontró el contenedor de LeoContigo');
}

const contenedor: HTMLElement = app;

function irAlInicio(): void {
  mostrarPantallaInicio(
    contenedor,
    irALectura,
    irAlLogin
  );

  window.scrollTo(0, 0);
}

function irAlLogin(
  rol: 'estudiante' | 'docente'
): void {
  mostrarPantallaLogin(
    contenedor,
    rol,
    irAlAreaPrivada,
    irAlInicio
  );

  window.scrollTo(0, 0);
}

function irAlAreaPrivada(
  perfil: PerfilUsuario
): void {
    if (perfil.rol === 'estudiante') {
    mostrarPantallaEstudiante(
      contenedor,
      perfil,
      (lectura) => {
        window.alert(
          `Próximamente podrás leer: ${lectura.titulo}`
        );
      },
      async () => {
        await cerrarSesion();
        irAlInicio();
      }
    );

    window.scrollTo(0, 0);
    return;
  }
  if (perfil.rol === 'docente') {
    mostrarPantallaDocente(
      contenedor,
      perfil,
      async () => {
        await cerrarSesion();
        irAlInicio();
      }
    );

    window.scrollTo(0, 0);
    return;
  }

  contenedor.innerHTML = `
    <main class="login-pagina">
      <section class="login-contenido">
        <h1 id="saludo-usuario"></h1>
        <p id="rol-usuario"></p>

        <p>Tu sesión se ha iniciado correctamente.</p>

        <p class="login-mensaje" role="alert"></p>

        <button
          class="login-boton"
          type="button"
          data-cerrar-sesion
        >
          Cerrar sesión
        </button>
      </section>
    </main>
  `;

  const saludo = contenedor.querySelector('#saludo-usuario');
  const rol = contenedor.querySelector('#rol-usuario');

  if (saludo) {
    saludo.textContent = `¡Hola, ${perfil.nombres}!`;
  }

  if (rol) {
    rol.textContent = `Tipo de cuenta: ${perfil.rol}`;
  }

  const boton = contenedor.querySelector<HTMLButtonElement>(
    '[data-cerrar-sesion]'
  );

  boton?.addEventListener('click', async () => {
    boton.disabled = true;

    try {
      await cerrarSesion();
      irAlInicio();
    } catch {
      const mensaje = contenedor.querySelector('.login-mensaje');

      if (mensaje) {
        mensaje.textContent =
          'No se pudo cerrar la sesión. Intenta nuevamente.';
      }

      boton.disabled = false;
    }
  });

  window.scrollTo(0, 0);
}

function irALectura(): void {
  mostrarPantallaLectura(
    contenedor,
    lecturaDemostracion,
    irAlDesafio,
    irAlInicio
  );

  window.scrollTo(0, 0);
}

function irAlDesafio(): void {
  mostrarPantallaDesafio(
    contenedor,
    lecturaDemostracion,
    irAResultados,
    irALectura
  );

  window.scrollTo(0, 0);
}

function irAResultados(
  respuestas: Readonly<Record<string, string>>
): void {
  const preguntas = lecturaDemostracion.preguntas;
  const totalPreguntas = preguntas.length;

  const puntaje = calcularPuntaje(
    preguntas,
    respuestas
  );

  const resultado = obtenerResultado(
    puntaje,
    totalPreguntas
  );

  mostrarPantallaResultados(
    contenedor,
    puntaje,
    totalPreguntas,
    resultado,
    irALectura,
    irAlInicio
  );

  window.scrollTo(0, 0);
}

async function iniciarAplicacion(): Promise<void> {
  contenedor.innerHTML = `
    <main class="login-pagina">
      <section class="login-contenido" role="status">
        <h1>Preparando tu aventura...</h1>
        <p>Espera un momento.</p>
      </section>
    </main>
  `;

  try {
    const perfil = await recuperarSesion();

    if (perfil) {
      irAlAreaPrivada(perfil);
      return;
    }

    irAlInicio();
  } catch {
    contenedor.innerHTML = `
      <main class="login-pagina">
        <section class="login-contenido">
          <h1>No pudimos verificar tu sesión</h1>
          <p>Intenta nuevamente.</p>
          <button
            class="login-boton"
            type="button"
            data-reintentar
          >
            Reintentar
          </button>
        </section>
      </main>
    `;

    contenedor
      .querySelector('[data-reintentar]')
      ?.addEventListener('click', () => {
        void iniciarAplicacion();
      });
  }
}

void iniciarAplicacion();
