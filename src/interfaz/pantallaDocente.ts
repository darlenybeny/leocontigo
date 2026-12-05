import './pantallaDocente.css';

import type { PerfilUsuario } from '../autenticacion/perfilUsuario';
import type { SeccionDocente } from '../docentes/seccionDocente';
import { mostrarFormularioRegistroEstudiante } from './formularioRegistroEstudiante';
import {
  obtenerSeccionesDocente,
  obtenerEstudiantesDocente
} from '../docentes/servicioDocente';

import {
  mostrarListaEstudiantesDocente
} from './listaEstudiantesDocente';
import {
  cargarSeguimientoDocente
} from './seguimientoDocenteVista';

export function mostrarPantallaDocente(
  contenedor: HTMLElement,
  perfil: PerfilUsuario,
  alCerrarSesion: () => Promise<void>
): void {
  contenedor.innerHTML = `
    <div class="docente-panel">

      <aside class="docente-sidebar">
        <div class="docente-logo">
          ✦ Leo<span>Contigo</span>
        </div>

        <span class="docente-etiqueta">
          Portal docente
        </span>

        <nav class="docente-menu" aria-label="Menú docente">
          <span class="docente-menu-titulo">
            MENÚ PRINCIPAL
          </span>

          <a class="docente-menu-activo" href="#docente-inicio">
            <span aria-hidden="true">⌂</span>
            Inicio
          </a>

          <a href="#docente-secciones">
            <span aria-hidden="true">▤</span>
            Mis secciones
          </a>

          <a href="#docente-estudiantes">
            <span aria-hidden="true">♧</span>
            Estudiantes
         </a>

          <a href="#docente-progreso">
  <span aria-hidden="true">▥</span>
  Progreso lector
</a>
        </nav>

        <div class="docente-sidebar-inferior">
          <button
            class="docente-cerrar-sesion"
            type="button"
            data-cerrar-sesion
          >
            Cerrar sesión
          </button>

          <p class="docente-error-sesion" role="alert"></p>
        </div>
      </aside>

      <div class="docente-contenido">

        <header class="docente-encabezado">
          <div>
            <span class="docente-subtitulo">
              Tu espacio educativo
            </span>
            <h1>Panel docente</h1>
          </div>

          <div class="docente-cuenta">
            <div class="docente-avatar" aria-hidden="true">
              D
            </div>

            <div>
              <strong id="docente-nombre"></strong>
              <small>Docente</small>
            </div>
          </div>
        </header>

        <main id="docente-inicio">

          <section class="docente-bienvenida">
            <div>
              <span class="docente-bienvenida-etiqueta">
                ✨ Juntos aprendemos más
              </span>

              <h2 id="docente-saludo"></h2>

              <p>
                Cada pequeño lector tiene una gran aventura
                por delante. Acompaña a tus estudiantes
                y celebra sus logros.
              </p>
            </div>

            <img
              src="/images/mascota-saludo.png"
              alt="Lumi saludando a la docente"
            />
          </section>

          <section
            class="docente-resumen"
            aria-label="Resumen docente"
          >
            <article class="docente-tarjeta">
              <span class="docente-icono docente-icono-morado">
                📚
              </span>

              <h3>Mis secciones</h3>
              <strong id="docente-total-secciones">—</strong>
              <p>Secciones activas asignadas</p>
            </article>

            <article class="docente-tarjeta">
              <span class="docente-icono docente-icono-verde">
                👥
              </span>

              <h3>Mis estudiantes</h3>
                <strong id="docente-total-estudiantes">—</strong>
                <p>Estudiantes asignados</p>
            </article>

            <article class="docente-tarjeta">
              <span class="docente-icono docente-icono-amarillo">
                ⭐
              </span>

              <h3>Progreso lector</h3>
<strong id="docente-progreso-general">—</strong>
<p>Comprensión promedio de participantes</p>
            </article>
          </section>

          <section
            class="docente-secciones"
            id="docente-secciones"
          >
            <div class="docente-secciones-encabezado">
              <div>
                <h2>Mis secciones asignadas</h2>
                <p>
                  Consulta los grupos que acompañas
                  en sus aventuras de lectura.
                </p>
              </div>
            </div>

            <div
              class="docente-lista-secciones"
              id="docente-lista-secciones"
              aria-live="polite"
            >
              <p>Cargando tus secciones...</p>
            </div>
          </section>
<section
  class="docente-estudiantes"
  id="docente-estudiantes"
>
  <h2>Mis estudiantes</h2>

  <p class="docente-estudiantes-descripcion">
    Conoce a los pequeños lectores de tus secciones.
  </p>

  <div
    id="docente-lista-estudiantes"
    aria-live="polite"
  >
    <p>Cargando tus estudiantes...</p>
  </div>
</section>
<section
  class="docente-progreso"
  id="docente-progreso"
>
  <h2>Seguimiento académico</h2>

  <p class="docente-progreso-descripcion">
    Acompaña el progreso lector de tus estudiantes
    y descubre quiénes necesitan apoyo adicional.
  </p>

  <div
    id="docente-lista-progreso"
    aria-live="polite"
  >
    <p>Cargando progreso lector...</p>
  </div>
</section>
          <section class="docente-accesos">
            <h2>Accesos rápidos</h2>

           <div class="docente-accesos-lista">
  <button type="button" data-registrar-estudiante disabled>
    <span aria-hidden="true">➕</span>
    Registrar estudiante
    <small>Crear una nueva cuenta</small>
  </button>

  <button type="button" data-consultar-progreso>
  <span aria-hidden="true">📊</span>
  Consultar progreso
  <small>Conoce el rendimiento lector</small>
</button>
</div>
          </section>

          <div data-formulario-registro hidden></div>
        </main>

        <footer class="docente-footer">
          LeoContigo · Aprender a leer es una aventura.
        </footer>

      </div>
    </div>
  `;

  personalizarBienvenida(contenedor, perfil);
configurarCierreSesion(contenedor, alCerrarSesion);

const botonProgreso = contenedor.querySelector(
  '[data-consultar-progreso]'
);

botonProgreso?.addEventListener('click', () => {
  contenedor.querySelector('#docente-progreso')
    ?.scrollIntoView({ block: 'start' });
});

void cargarSecciones(contenedor);
}

function personalizarBienvenida(
  contenedor: HTMLElement,
  perfil: PerfilUsuario
): void {
  const nombre = contenedor.querySelector('#docente-nombre');
  const saludo = contenedor.querySelector('#docente-saludo');
  const avatar = contenedor.querySelector('.docente-avatar');

  if (nombre) {
    nombre.textContent =
      `${perfil.nombres} ${perfil.apellidos}`;
  }

  if (saludo) {
    saludo.textContent = `¡Hola, ${perfil.nombres}!`;
  }

  if (avatar) {
    avatar.textContent =
      perfil.nombres.charAt(0).toUpperCase();
  }
}

async function cargarSecciones(
  contenedor: HTMLElement
): Promise<void> {
  const lista = contenedor.querySelector<HTMLElement>(
    '#docente-lista-secciones'
  );

  const total = contenedor.querySelector(
    '#docente-total-secciones'
  );

  const listaEstudiantes = contenedor.querySelector<HTMLElement>(
    '#docente-lista-estudiantes'
  );

  const totalEstudiantes = contenedor.querySelector(
    '#docente-total-estudiantes'
  );

  if (!lista || !total || !listaEstudiantes || !totalEstudiantes) {
    return;
  }

  lista.textContent = 'Cargando tus secciones...';
  listaEstudiantes.textContent = 'Cargando tus estudiantes...';

  total.textContent = '—';
  totalEstudiantes.textContent = '—';

  try {
    const secciones = await obtenerSeccionesDocente();

    total.textContent = String(secciones.length);

    mostrarSecciones(lista, secciones);

    void cargarEstudiantes(contenedor, secciones);
    configurarRegistroEstudiante(contenedor, secciones);
  } catch {
    const espacioProgreso = contenedor.querySelector(
  '#docente-lista-progreso'
);

if (espacioProgreso) {
  espacioProgreso.textContent =
    'No se pudo cargar el progreso. Reintenta desde Mis secciones.';
}
    total.textContent = '—';
    totalEstudiantes.textContent = '—';

    lista.textContent =
      'No pudimos cargar tus secciones. Intenta nuevamente.';

    listaEstudiantes.textContent =
      'No pudimos cargar tus estudiantes porque tus secciones no están disponibles. Reintenta desde Mis secciones.';

    const reintentar = document.createElement('button');

    reintentar.type = 'button';
    reintentar.className = 'docente-reintentar';
    reintentar.textContent = 'Reintentar';

    reintentar.addEventListener('click', () => {
      void cargarSecciones(contenedor);
    });

    lista.appendChild(reintentar);
  }
}

function mostrarSecciones(
  lista: HTMLElement,
  secciones: readonly SeccionDocente[]
): void {
  lista.replaceChildren();

  if (secciones.length === 0) {
    lista.textContent =
      'Todavía no tienes secciones asignadas.';

    return;
  }

  secciones.forEach((seccion) => {
    lista.appendChild(crearTarjetaSeccion(seccion));
  });
}

function crearTarjetaSeccion(
  seccion: SeccionDocente
): HTMLElement {
  const tarjeta = document.createElement('article');

  tarjeta.className = 'docente-tarjeta-seccion';

  const icono = document.createElement('span');
  icono.className = 'docente-icono-seccion';
  icono.textContent = '🎓';
  icono.setAttribute('aria-hidden', 'true');

  const informacion = document.createElement('div');

  const titulo = document.createElement('h3');
  titulo.textContent =
    `${seccion.grado}.º grado — Sección ${seccion.seccion}`;

  const anio = document.createElement('p');
  anio.textContent =
    `Año lectivo ${seccion.anio_lectivo}`;

  const estado = document.createElement('span');
  estado.className = 'docente-estado-seccion';
  estado.textContent = 'Activa';

  informacion.append(titulo, anio);
  tarjeta.append(icono, informacion, estado);

  return tarjeta;
}

function configurarCierreSesion(
  contenedor: HTMLElement,
  alCerrarSesion: () => Promise<void>
): void {
  const boton = contenedor.querySelector<HTMLButtonElement>(
    '[data-cerrar-sesion]'
  );

  const mensaje = contenedor.querySelector(
    '.docente-error-sesion'
  );

  boton?.addEventListener('click', async () => {
    boton.disabled = true;

    if (mensaje) {
      mensaje.textContent = '';
    }

    try {
      await alCerrarSesion();
    } catch {
      if (mensaje) {
        mensaje.textContent =
          'No se pudo cerrar la sesión. Intenta nuevamente.';
      }

      boton.disabled = false;
    }
  });
}


async function cargarEstudiantes(
  contenedor: HTMLElement,
  secciones: readonly SeccionDocente[]
): Promise<void> {
  const lista = contenedor.querySelector<HTMLElement>(
    '#docente-lista-estudiantes'
  );

  const total = contenedor.querySelector(
    '#docente-total-estudiantes'
  );

  if (!lista || !total) {
    return;
  }
const espacioProgreso = contenedor.querySelector(
  '#docente-lista-progreso'
);

const indicadorProgreso = contenedor.querySelector(
  '#docente-progreso-general'
);

if (espacioProgreso) {
  espacioProgreso.textContent = 'Cargando progreso lector...';
}

if (indicadorProgreso) {
  indicadorProgreso.textContent = '—';
}
  try {
    const estudiantes = await obtenerEstudiantesDocente();

    const idsSecciones = new Set(
      secciones.map((seccion) => seccion.id)
    );

    const estudiantesAsignados = estudiantes.filter(
      (estudiante) =>
        idsSecciones.has(estudiante.seccion_id)
    );

    total.textContent = String(
      estudiantesAsignados.length
    );

    mostrarListaEstudiantesDocente(
      lista,
      estudiantesAsignados,
      secciones
    );
    void cargarSeguimientoDocente(
  contenedor,
  estudiantesAsignados,
  secciones
);
  } catch {
    if (espacioProgreso) {
  espacioProgreso.textContent =
    'No se pudo cargar el progreso. Reintenta desde Mis estudiantes.';
}
    total.textContent = '—';

    lista.textContent =
      'No pudimos cargar tus estudiantes. Intenta nuevamente.';

    const reintentar = document.createElement('button');

    reintentar.type = 'button';
    reintentar.className = 'docente-reintentar';
    reintentar.textContent = 'Reintentar';

    reintentar.addEventListener('click', () => {
      lista.textContent = 'Cargando tus estudiantes...';

      void cargarEstudiantes(contenedor, secciones);
    });

    lista.appendChild(reintentar);
  }
}
function configurarRegistroEstudiante(
  contenedor: HTMLElement,
  secciones: readonly SeccionDocente[]
): void {
  const boton = contenedor.querySelector<HTMLButtonElement>(
    '[data-registrar-estudiante]'
  );

  const espacioFormulario = contenedor.querySelector<HTMLElement>(
    '[data-formulario-registro]'
  );

  if (!boton || !espacioFormulario) {
    return;
  }

  boton.disabled = !secciones.some(
    (seccion) => seccion.activa
  );

  const cerrarFormulario = (): void => {
  espacioFormulario.hidden = true;
  espacioFormulario.replaceChildren();
  boton.disabled = false;
  boton.focus();
};

  boton.onclick = () => {
    boton.disabled = true;
    espacioFormulario.hidden = false;

    mostrarFormularioRegistroEstudiante(
      espacioFormulario,
      secciones,
      () => {
        cerrarFormulario();
        void cargarEstudiantes(contenedor, secciones);
      },
      cerrarFormulario
    );

    espacioFormulario.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };
}