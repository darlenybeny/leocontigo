
import './style.css';

import { mostrarPantallaInicio } from './interfaz/pantallaInicio';
import { mostrarPantallaLectura } from './interfaz/pantallaLectura';
import {
  mostrarPantallaDesafio,
  mostrarDesafioEstudiante
} from './interfaz/pantallaDesafio';
import { mostrarPantallaResultados } from './interfaz/pantallaResultados';
import { mostrarPantallaLogin } from './interfaz/pantallaLogin';
import { mostrarPantallaDocente } from './interfaz/pantallaDocente';
import { mostrarPantallaAdministrador } from './interfaz/pantallaAdministrador';
import { mostrarPantallaEstudiante } from './interfaz/pantallaEstudiante';
import type { LecturaEstudiante } from './estudiantes/lecturaEstudiante';

import {
  registrarServiceWorker
} from './pwa/registrarServiceWorker';

import type { LecturaPublica } from './lecturas/tipos';
import {
  obtenerPreguntasLectura,
  evaluarDesafioEstudiante
} from './estudiantes/servicioEstudiante';

import {
  adaptarLecturaEstudiante
} from './estudiantes/adaptarLecturaEstudiante';

import type { PerfilUsuario } from './autenticacion/perfilUsuario';
import {
  cerrarSesion,
  recuperarSesion
} from './autenticacion/servicioAutenticacion';

import { lecturaDemostracion } from './lecturas/lecturaDemostracion';

import { calcularPuntaje } from './evaluacion/calcularPuntaje';
import { obtenerResultado } from './evaluacion/obtenerResultado';

import {
  obtenerRutaPrivada,
  esRutaPrivada,
  esRutaConocida,
  obtenerTipoAcceso,
  obtenerRutaLogin,
  actualizarRuta
} from './navegacion/rutas';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('No se encontró el contenedor de LeoContigo');
}

const contenedor: HTMLElement = app;

function irAlInicio(): void {
  actualizarRuta('/');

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
  actualizarRuta(obtenerRutaLogin(rol));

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
  actualizarRuta(
    obtenerRutaPrivada(perfil.rol),
    true
  );

  const alCerrarSesion = async (): Promise<void> => {
    await cerrarSesion();
    actualizarRuta('/', true);
    irAlInicio();
  };

  switch (perfil.rol) {
    case 'estudiante':
      mostrarPantallaEstudiante(
        contenedor,
        perfil,
        (lectura) => {
          irALecturaEstudiante(lectura, perfil);
        },
        alCerrarSesion
      );
      break;

    case 'docente':
      mostrarPantallaDocente(
        contenedor,
        perfil,
        alCerrarSesion
      );
      break;

    case 'administrador':
      mostrarPantallaAdministrador(
        contenedor,
        perfil,
        alCerrarSesion
      );
      break;
  }

  window.scrollTo(0, 0);
}


function irALecturaEstudiante(
  lectura: LecturaEstudiante,
  perfil: PerfilUsuario
): void {
  const contenidoLectura = adaptarLecturaEstudiante(lectura);

  mostrarPantallaLectura(
    contenedor,
    contenidoLectura,
    () => {
      void irAlDesafioEstudiante(lectura, perfil);
    },
    () => {
      irAlAreaPrivada(perfil);
    }
  );

  window.scrollTo(0, 0);
}

async function irAlDesafioEstudiante(
  lectura: LecturaEstudiante,
  perfil: PerfilUsuario
): Promise<void> {
  contenedor.innerHTML = `
    <main class="login-pagina">
      <section class="login-contenido" role="status">
        <h1>Preparando tu desafío...</h1>
        <p>Lumi está preparando tus preguntas.</p>
      </section>
    </main>
  `;

  window.scrollTo(0, 0);

  try {
    const preguntas = await obtenerPreguntasLectura(
      lectura.id
    );

    const lecturaPublica: LecturaPublica = {
  ...adaptarLecturaEstudiante(lectura),
  preguntas
};

    mostrarDesafioEstudiante(
  contenedor,
  lecturaPublica,
  (respuestas) => {
    void irAResultadosEstudiante(
      lectura,
      perfil,
      respuestas
    );
  },
  () => {
    irALecturaEstudiante(lectura, perfil);
  }
);

    window.scrollTo(0, 0);
  } catch {
    contenedor.innerHTML = `
      <main class="login-pagina">
        <section class="login-contenido">
          <h1>No pudimos cargar tu desafío</h1>

          <p>
            No te preocupes. Puedes intentarlo nuevamente.
          </p>

          <button
            class="login-boton"
            id="reintentar-desafio"
            type="button"
          >
            Reintentar
          </button>

          <button
            class="login-boton"
            id="regresar-lectura"
            type="button"
          >
            Volver a la lectura
          </button>
        </section>
      </main>
    `;

    contenedor
      .querySelector('#reintentar-desafio')
      ?.addEventListener('click', () => {
        void irAlDesafioEstudiante(lectura, perfil);
      });

    contenedor
      .querySelector('#regresar-lectura')
      ?.addEventListener('click', () => {
        irALecturaEstudiante(lectura, perfil);
      });
  }
}

async function irAResultadosEstudiante(
  lectura: LecturaEstudiante,
  perfil: PerfilUsuario,
  respuestas: Record<string, string>
): Promise<void> {

  contenedor.innerHTML = `
    <main class="login-pagina">
      <section class="login-contenido" role="status">
        <h1>¡Calculando tus resultados!</h1>
        <p>Lumi está preparando tus estrellas.</p>
      </section>
    </main>
  `;

  window.scrollTo(0, 0);

  try {
    const resultado = await evaluarDesafioEstudiante(
      lectura.id,
      respuestas
    );

    mostrarPantallaResultados(
      contenedor,
      resultado.puntaje,
      resultado.total_preguntas,
      {
        porcentaje: resultado.porcentaje,
        estrellas: resultado.estrellas
      },
      () => {
        irALecturaEstudiante(lectura, perfil);
      },
      () => {
        irAlAreaPrivada(perfil);
      }
    );

    window.scrollTo(0, 0);

  } catch {
    contenedor.innerHTML = `
      <main class="login-pagina">
        <section class="login-contenido">

          <h1>No pudimos confirmar tus resultados</h1>

          <p role="alert">
            Tu desafío pudo haberse guardado.
            Regresá a tus aventuras para continuar.
          </p>

          <button
            class="login-boton"
            id="volver-panel-estudiante"
            type="button"
          >
            Volver a mis aventuras
          </button>

        </section>
      </main>
    `;

    contenedor
      .querySelector('#volver-panel-estudiante')
      ?.addEventListener('click', () => {
        irAlAreaPrivada(perfil);
      });

    window.scrollTo(0, 0);
  }
}


function irALectura(): void {
  actualizarRuta('/demo');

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

function mostrarRutaNoEncontrada(): void {
  contenedor.innerHTML = `
    <main class="login-pagina">
      <section class="login-contenido">
        <h1>404 — Página no encontrada</h1>

        <p>
          Parece que esta aventura todavía no existe.
        </p>

        <button
          class="login-boton"
          type="button"
          data-volver-inicio
        >
          Volver al inicio
        </button>
      </section>
    </main>
  `;

  contenedor
    .querySelector('[data-volver-inicio]')
    ?.addEventListener('click', irAlInicio);

  window.scrollTo(0, 0);
}

let versionNavegacion = 0;

async function iniciarAplicacion(): Promise<void> {
  const version = ++versionNavegacion;
  const ruta = window.location.pathname;
  const busqueda = window.location.search;

  if (!esRutaConocida(ruta)) {
    mostrarRutaNoEncontrada();
    return;
  }

  if (ruta === '/demo') {
    irALectura();
    return;
  }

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

    if (version !== versionNavegacion) {
      return;
    }

    if (perfil) {
      irAlAreaPrivada(perfil);
      return;
    }

    if (esRutaPrivada(ruta)) {
      const tipoAcceso =
        ruta === '/estudiante'
          ? 'estudiante'
          : 'docente';

      actualizarRuta(
        obtenerRutaLogin(tipoAcceso),
        true
      );

      irAlLogin(tipoAcceso);
      return;
    }

    if (ruta === '/login') {
      irAlLogin(obtenerTipoAcceso(busqueda));
      return;
    }

    irAlInicio();

  } catch {
    if (version !== versionNavegacion) {
      return;
    }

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

window.addEventListener('popstate', () => {
  void iniciarAplicacion();
});

void iniciarAplicacion();
registrarServiceWorker();
