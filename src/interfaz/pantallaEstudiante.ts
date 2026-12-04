
import type { PerfilUsuario } from '../autenticacion/perfilUsuario';
import type { LecturaEstudiante } from '../estudiantes/lecturaEstudiante';
import {
  obtenerLecturasEstudiante,
  obtenerProgresoEstudiante
} from '../estudiantes/servicioEstudiante';

import './pantallaEstudiante.css';

export function mostrarPantallaEstudiante(
  contenedor: HTMLElement,
  perfil: PerfilUsuario,
  alSeleccionarLectura: (lectura: LecturaEstudiante) => void,
  alCerrarSesion: () => Promise<void>
): void {
  contenedor.innerHTML = `
    <main class="estudiante-pagina">

      <header class="estudiante-navegacion">
        <span class="estudiante-marca">
          ✦ Leo<span>Contigo</span>
        </span>

        <button
          class="estudiante-salir"
          type="button"
          data-cerrar-sesion
        >
          Cerrar sesión
        </button>
      </header>

      <section class="estudiante-bienvenida">
        <div>
          <span class="estudiante-etiqueta">
            ✨ Mi mundo lector
          </span>

          <h1 data-saludo></h1>

          <p>
            ¡Cada historia es una nueva aventura!
            Descubre, aprende y diviértete leyendo.
          </p>
        </div>

        <div class="estudiante-mascota" aria-hidden="true">
          <svg viewBox="0 0 160 160">
            <ellipse cx="80" cy="146" rx="55" ry="9"
              fill="#6036a5" opacity=".25"/>

            <path d="M40 48 L30 15 Q55 12 60 42"
              fill="#a8e6a3"/>

            <path d="M100 42 Q115 8 132 20 L122 53"
              fill="#a8e6a3"/>

            <ellipse cx="80" cy="82" rx="59" ry="58"
              fill="#a8e6a3"/>

            <ellipse cx="57" cy="67" rx="19" ry="23"
              fill="white"/>

            <ellipse cx="103" cy="67" rx="19" ry="23"
              fill="white"/>

            <circle cx="61" cy="71" r="9" fill="#34284e"/>
            <circle cx="99" cy="71" r="9" fill="#34284e"/>

            <circle cx="64" cy="67" r="3" fill="white"/>
            <circle cx="102" cy="67" r="3" fill="white"/>

            <ellipse cx="37" cy="90" rx="10" ry="6"
              fill="#f5b4bf"/>

            <ellipse cx="123" cy="90" rx="10" ry="6"
              fill="#f5b4bf"/>

            <path d="M63 91 Q80 113 97 91"
              fill="#34284e"/>

            <path d="M25 108 L80 119 L135 108
              L131 142 L80 155 L29 142Z"
              fill="#ffd77b" stroke="#d5a44e"
              stroke-width="3"/>

            <path d="M80 119 V155"
              stroke="#d5a44e" stroke-width="3"/>
          </svg>
        </div>
      </section>

     
<section class="estudiante-progreso">
  <h2>Mi progreso</h2>

  <div class="estudiante-estadisticas">

    <article class="estudiante-estadistica">
      <span aria-hidden="true">⭐</span>
      <strong data-estrellas>—</strong>
      <p>Mis estrellas</p>
    </article>

    <article class="estudiante-estadistica">
      <span aria-hidden="true">📚</span>
      <strong data-lecturas-completadas>—</strong>
      <p>Lecturas completadas</p>
    </article>

    <article class="estudiante-estadistica">
      <span aria-hidden="true">🏆</span>
      <strong data-comprension>—</strong>
      <p>Comprensión lectora</p>
    </article>

  </div>

  <p
    class="estudiante-nota"
    data-mensaje-progreso
    role="status"
  >
    Cargando tu progreso lector...
  </p>

  <button
    class="estudiante-boton"
    type="button"
    data-reintentar-progreso
    hidden
  >
    Intentar nuevamente
  </button>
</section>


      <section class="estudiante-aventuras">
        <h2>Mis aventuras</h2>
        <p>Elige una historia y comienza a explorar.</p>

        <div
          class="estudiante-mensaje"
          data-mensaje-lecturas
          role="status"
        ></div>

        <div
          class="estudiante-lecturas"
          data-lista-lecturas
        ></div>

        <button
          class="estudiante-boton"
          type="button"
          data-reintentar
          hidden
        >
          Intentar nuevamente
        </button>
      </section>

      <p
        class="estudiante-error"
        data-error-sesion
        role="alert"
      ></p>

      <footer class="estudiante-footer">
        LeoContigo · ¡Leer es una aventura! 💜
      </footer>

    </main>
  `;

  const saludo = contenedor.querySelector('[data-saludo]');

  if (saludo) {
    saludo.textContent = `¡Hola, ${perfil.nombres}!`;
  }

  const lista = contenedor.querySelector<HTMLElement>(
    '[data-lista-lecturas]'
  );

  const mensaje = contenedor.querySelector<HTMLElement>(
    '[data-mensaje-lecturas]'
  );

  const reintentar = contenedor.querySelector<HTMLButtonElement>(
    '[data-reintentar]'
  );

  const botonSalir = contenedor.querySelector<HTMLButtonElement>(
    '[data-cerrar-sesion]'
  );

  const errorSesion = contenedor.querySelector<HTMLElement>(
    '[data-error-sesion]'
  );

  if (!lista || !mensaje || !reintentar) {
    return;
  }

  const estrellas = contenedor.querySelector<HTMLElement>(
    '[data-estrellas]'
  );

  const lecturasCompletadas =
    contenedor.querySelector<HTMLElement>(
      '[data-lecturas-completadas]'
    );

  const comprension = contenedor.querySelector<HTMLElement>(
    '[data-comprension]'
  );

  const mensajeProgreso =
    contenedor.querySelector<HTMLElement>(
      '[data-mensaje-progreso]'
    );

  const reintentarProgreso =
    contenedor.querySelector<HTMLButtonElement>(
      '[data-reintentar-progreso]'
    );

  async function cargarProgreso(): Promise<void> {
    if (
      !estrellas ||
      !lecturasCompletadas ||
      !comprension ||
      !mensajeProgreso ||
      !reintentarProgreso
    ) {
      return;
    }

    estrellas.textContent = '—';
    lecturasCompletadas.textContent = '—';
    comprension.textContent = '—';

    mensajeProgreso.textContent =
      'Cargando tu progreso lector...';

    reintentarProgreso.hidden = true;

    try {
      const progreso = await obtenerProgresoEstudiante(
        perfil.id
      );

      estrellas.textContent =
        String(progreso.estrellasTotales);

      lecturasCompletadas.textContent =
        String(progreso.lecturasCompletadas);

      comprension.textContent =
        `${progreso.comprensionLectora}%`;

      mensajeProgreso.textContent =
        progreso.lecturasCompletadas === 0
          ? '¡Completa tu primera aventura y consigue tus estrellas!'
          : '¡Cada aventura te ayuda a crecer como lector!';

    } catch {
      mensajeProgreso.textContent =
        'No pudimos cargar tu progreso. Intenta nuevamente.';

      reintentarProgreso.hidden = false;
    }
  }

  reintentarProgreso?.addEventListener('click', () => {
       void cargarProgreso();
  });


  async function cargarLecturas(): Promise<void> {
    if (!lista || !mensaje || !reintentar) {
      return;
    }

    lista.replaceChildren();
    mensaje.textContent = 'Buscando tus próximas aventuras...';
    reintentar.hidden = true;

    try {
      const lecturas = await obtenerLecturasEstudiante();

      if (lecturas.length === 0) {
        mensaje.textContent =
          '¡Pronto tendrás nuevas historias para descubrir!';
        return;
      }

      mensaje.textContent = '';

      for (const lectura of lecturas) {
        lista.appendChild(
          crearTarjetaLectura(lectura, alSeleccionarLectura)
        );
      }
    } catch {
      mensaje.textContent =
        'No pudimos cargar tus aventuras. Intenta nuevamente.';

      reintentar.hidden = false;
    }
  }

  reintentar.addEventListener('click', () => {
    void cargarLecturas();
  });

  botonSalir?.addEventListener('click', async () => {
    botonSalir.disabled = true;

    if (errorSesion) {
      errorSesion.textContent = '';
    }

    try {
      await alCerrarSesion();
    } catch {
      if (errorSesion) {
        errorSesion.textContent =
          'No pudimos cerrar tu sesión. Intenta nuevamente.';
      }

      botonSalir.disabled = false;
    }
  });

    void cargarLecturas();
    void cargarProgreso();
}

function crearTarjetaLectura(
  lectura: LecturaEstudiante,
  alSeleccionar: (lectura: LecturaEstudiante) => void
): HTMLElement {
  const tarjeta = document.createElement('article');

  tarjeta.className = 'estudiante-tarjeta';

  const portada = document.createElement('div');
  portada.className = 'estudiante-portada';

  if (lectura.imagen_url) {
    const imagen = document.createElement('img');

    imagen.src = lectura.imagen_url;
    imagen.alt = `Ilustración de ${lectura.titulo}`;
    imagen.loading = 'lazy';

    imagen.addEventListener('error', () => {
      portada.textContent = '📖';
    }, { once: true });

    portada.appendChild(imagen);
  } else {
    portada.textContent = '📖';
  }

  const contenido = document.createElement('div');
  contenido.className = 'estudiante-tarjeta-contenido';

  const nivel = document.createElement('span');
  nivel.className = 'estudiante-nivel';
  nivel.textContent = `✦ Nivel ${lectura.nivel}`;

  const titulo = document.createElement('h3');
  titulo.textContent = lectura.titulo;

  const descripcion = document.createElement('p');
  descripcion.textContent = lectura.descripcion;

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'estudiante-boton';
  boton.textContent = '¡Vamos a leer! →';

  boton.addEventListener('click', () => {
    alSeleccionar(lectura);
  });

  contenido.append(nivel, titulo, descripcion, boton);
  tarjeta.append(portada, contenido);

  return tarjeta;
}
