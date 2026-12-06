import './pantallaAdministrador.css';
import { mostrarGestionDocentes } from "./gestionDocentesVista";
import { mostrarGestionSecciones } from './gestionSeccionesVista';
import { mostrarGestionAsignaciones } from "./gestionAsignacionesVista";
import { mostrarGestionLecturas } from './gestionLecturasVista';
import type {
  PerfilUsuario
} from '../autenticacion/perfilUsuario';

import {
  obtenerResumenAdministrador
} from '../administracion/servicioAdministrador';

export function mostrarPantallaAdministrador(
  contenedor: HTMLElement,
  perfil: PerfilUsuario,
  alCerrarSesion: () => Promise<void>
): void {
  contenedor.innerHTML = `
    <div class="admin-panel">

      <aside class="admin-sidebar">
        <div class="admin-logo">
          ✦ Leo<span>Contigo</span>
        </div>

        <span class="admin-etiqueta">
          Portal administrativo
        </span>

        <nav class="admin-menu" aria-label="Menú administrativo">
          <small>MENÚ PRINCIPAL</small>

          <a class="admin-menu-activo" href="#admin-inicio">
            <span aria-hidden="true">⌂</span> Inicio
          </a>

          <a href="#admin-docentes">
            <span aria-hidden="true">♧</span> Docentes
          </a>

          <a href="#admin-secciones">
            <span aria-hidden="true">▤</span> Secciones
          </a>

          <a href="#admin-asignaciones">
            <span aria-hidden="true">▥</span> Asignaciones
          </a>

          <a href="#admin-lecturas">
            <span aria-hidden="true">▧</span> Lecturas y desafíos
          </a>
        </nav>

        <div class="admin-sidebar-inferior">
          <button type="button" data-cerrar-sesion>
            Cerrar sesión
          </button>

          <p id="admin-error-sesion" role="alert"></p>
        </div>
      </aside>

      <div class="admin-contenido">

        <header class="admin-encabezado">
          <div>
            <small>Tu espacio de gestión educativa</small>
            <h1>Panel administrativo</h1>
          </div>

          <div class="admin-cuenta">
            <div class="admin-avatar" aria-hidden="true">A</div>

            <div>
              <strong id="admin-nombre"></strong>
              <small>Administrador</small>
            </div>
          </div>
        </header>

        <main id="admin-inicio">

          <section class="admin-bienvenida">
            <div>
              <span class="admin-bienvenida-etiqueta">
                ✨ Juntos formamos grandes lectores
              </span>

              <h2 id="admin-saludo"></h2>

              <p>
                Cada gran aventura comienza con una pequeña
                historia. Gestiona nuestra comunidad educativa
                y ayúdanos a construir un mundo lleno de lectores.
              </p>
            </div>

            <img
              src="/images/mascota-saludo.png"
              alt="Lumi dando la bienvenida"
            />
          </section>

          <section class="admin-resumen" aria-label="Resumen administrativo">

            <article class="admin-tarjeta">
              <span class="admin-icono admin-morado" aria-hidden="true">
                👩‍🏫
              </span>
              <h3>Docentes activos</h3>
              <strong id="admin-total-docentes">—</strong>
              <p>Educadores de nuestra comunidad</p>
            </article>

            <article class="admin-tarjeta">
              <span class="admin-icono admin-verde" aria-hidden="true">
                👥
              </span>
              <h3>Estudiantes activos</h3>
              <strong id="admin-total-estudiantes">—</strong>
              <p>Pequeños grandes lectores</p>
            </article>

            <article class="admin-tarjeta">
              <span class="admin-icono admin-amarillo" aria-hidden="true">
                🏫
              </span>
              <h3>Secciones activas</h3>
              <strong id="admin-total-secciones">—</strong>
              <p>Grupos escolares disponibles</p>
            </article>

            <article class="admin-tarjeta">
              <span class="admin-icono admin-azul" aria-hidden="true">
                📚
              </span>
              <h3>Lecturas educativas</h3>
              <strong id="admin-total-lecturas">—</strong>
              <p>Aventuras de aprendizaje</p>
            </article>

          </section>

          <section class="admin-publicaciones">
            <h2>Contenido educativo publicado</h2>

            <div class="admin-publicaciones-detalle">
              <p id="admin-estado-publicaciones">Cargando...</p>
              <strong id="admin-porcentaje-publicado">—</strong>
            </div>

            <progress
              id="admin-barra-publicaciones"
              max="100"
              aria-label="Porcentaje de lecturas publicadas"
            ></progress>

            <p id="admin-mensaje-resumen" role="status"></p>

            <button
              class="admin-boton"
              type="button"
              data-reintentar-resumen
              hidden
            >
              Reintentar
            </button>
          </section>

          <section class="admin-accesos">
            <h2>Gestión administrativa</h2>

            <div class="admin-accesos-lista">

              <a href="#admin-docentes">
                <span aria-hidden="true">👩‍🏫</span>
                <strong>Gestionar docentes</strong>
                <small>Administra las cuentas de educadores</small>
              </a>

              <a href="#admin-secciones">
                <span aria-hidden="true">🏫</span>
                <strong>Gestionar secciones</strong>
                <small>Organiza los grupos escolares</small>
              </a>

              <a href="#admin-asignaciones">
                <span aria-hidden="true">📋</span>
                <strong>Asignaciones docentes</strong>
                <small>Vincula docentes con sus secciones</small>
              </a>

              <a href="#admin-lecturas">
                <span aria-hidden="true">📖</span>
                <strong>Contenido educativo</strong>
                <small>Gestiona historias y desafíos</small>
              </a>

            </div>
          </section>

          <section class="admin-modulo" id="admin-docentes">
            <h2>Gestión de docentes</h2>
            <div id="admin-lista-docentes">
              <p>Módulo en preparación.</p>
            </div>
          </section>

          <section class="admin-modulo" id="admin-secciones">
            <h2>Gestión de secciones</h2>
            <div id="admin-lista-secciones">
              <p>Módulo en preparación.</p>
            </div>
          </section>

          <section class="admin-modulo" id="admin-asignaciones">
            <h2>Asignaciones docentes</h2>
            <div id="admin-lista-asignaciones">
              <p>Módulo en preparación.</p>
            </div>
          </section>

          <section class="admin-modulo" id="admin-lecturas">
            <h2>Lecturas y desafíos</h2>
            <div id="admin-lista-lecturas"></div>
          </section>

        </main>

        <footer class="admin-footer">
          LeoContigo · Aprender a leer es una aventura.
        </footer>

      </div>
    </div>
  `;

  const panel = contenedor.querySelector<HTMLElement>(
    '.admin-panel'
  );

  if (!panel) {
    return;
  }

  personalizarBienvenida(panel, perfil);
  configurarCierreSesion(panel, alCerrarSesion);

    panel
    .querySelector('[data-reintentar-resumen]')
    ?.addEventListener('click', () => {
      void cargarResumenAdministrador(panel);
    });

  void cargarResumenAdministrador(panel);

    const contenedorAsignaciones = panel.querySelector<HTMLElement>(
    '#admin-lista-asignaciones'
  );

  const actualizarAsignaciones = contenedorAsignaciones
    ? mostrarGestionAsignaciones(contenedorAsignaciones)
    : undefined;

  const contenedorSecciones = panel.querySelector<HTMLElement>(
    '#admin-lista-secciones'
  );

  if (contenedorSecciones) {
    mostrarGestionSecciones(contenedorSecciones, () => {
      void cargarResumenAdministrador(panel);
      void actualizarAsignaciones?.();
    });
  }

  const contenedorDocentes = panel.querySelector<HTMLElement>(
    '#admin-lista-docentes'
  );

  if (contenedorDocentes) {
    mostrarGestionDocentes(contenedorDocentes, () => {
      void cargarResumenAdministrador(panel);
      void actualizarAsignaciones?.();
    });
  }
  const contenedorLecturas =
  panel.querySelector<HTMLElement>(
    '#admin-lista-lecturas',
  );

if (contenedorLecturas) {
  mostrarGestionLecturas(
    contenedorLecturas,
    () => {
      void cargarResumenAdministrador(panel);
    },
  );
}
}

function personalizarBienvenida(
  panel: HTMLElement,
  perfil: PerfilUsuario
): void {
  asignarTexto(
    panel,
    '#admin-nombre',
    `${perfil.nombres} ${perfil.apellidos}`
  );

  asignarTexto(
    panel,
    '#admin-saludo',
    `¡Hola, ${perfil.nombres}!`
  );

  asignarTexto(
    panel,
    '.admin-avatar',
    perfil.nombres.charAt(0).toUpperCase()
  );
}

function asignarTexto(
  panel: HTMLElement,
  selector: string,
  texto: string
): void {
  const elemento = panel.querySelector(selector);

  if (elemento) {
    elemento.textContent = texto;
  }
}

async function cargarResumenAdministrador(
  panel: HTMLElement
): Promise<void> {
  const indicadores = [
    '#admin-total-docentes',
    '#admin-total-estudiantes',
    '#admin-total-secciones',
    '#admin-total-lecturas',
    '#admin-porcentaje-publicado'
  ];

  const boton = panel.querySelector<HTMLButtonElement>(
    '[data-reintentar-resumen]'
  );

  const barra = panel.querySelector<HTMLProgressElement>(
    '#admin-barra-publicaciones'
  );

  indicadores.forEach((selector) => {
    asignarTexto(panel, selector, '—');
  });

  asignarTexto(
    panel,
    '#admin-mensaje-resumen',
    'Cargando indicadores...'
  );

  asignarTexto(
    panel,
    '#admin-estado-publicaciones',
    'Cargando...'
  );

  barra?.removeAttribute('value');

  if (boton) {
    boton.hidden = true;
  }

  try {
    const resumen = await obtenerResumenAdministrador();

    if (!panel.isConnected) {
      return;
    }

    asignarTexto(
      panel,
      '#admin-total-docentes',
      String(resumen.totalDocentes)
    );

    asignarTexto(
      panel,
      '#admin-total-estudiantes',
      String(resumen.totalEstudiantes)
    );

    asignarTexto(
      panel,
      '#admin-total-secciones',
      String(resumen.totalSecciones)
    );

    asignarTexto(
      panel,
      '#admin-total-lecturas',
      String(resumen.totalLecturas)
    );

    const porcentaje = resumen.totalLecturas > 0
      ? Math.min(
          100,
          Math.round(
            resumen.lecturasPublicadas /
            resumen.totalLecturas * 100
          )
        )
      : 0;

    asignarTexto(
      panel,
      '#admin-estado-publicaciones',
      `${resumen.lecturasPublicadas} de ${resumen.totalLecturas} lecturas publicadas`
    );

    asignarTexto(
      panel,
      '#admin-porcentaje-publicado',
      `${porcentaje}%`
    );

    if (barra) {
      barra.value = porcentaje;
    }

    asignarTexto(panel, '#admin-mensaje-resumen', '');

  } catch {
    asignarTexto(
      panel,
      '#admin-estado-publicaciones',
      'Información no disponible'
    );

    asignarTexto(
      panel,
      '#admin-mensaje-resumen',
      'No pudimos cargar los indicadores. Intenta nuevamente.'
    );

    if (barra) {
      barra.value = 0;
    }

    if (boton) {
      boton.hidden = false;
    }
  }
}

function configurarCierreSesion(
  panel: HTMLElement,
  alCerrarSesion: () => Promise<void>
): void {
  const boton = panel.querySelector<HTMLButtonElement>(
    '[data-cerrar-sesion]'
  );

  boton?.addEventListener('click', async () => {
    boton.disabled = true;

    asignarTexto(panel, '#admin-error-sesion', '');

    try {
      await alCerrarSesion();
    } catch {
      asignarTexto(
        panel,
        '#admin-error-sesion',
        'No se pudo cerrar la sesión. Intenta nuevamente.'
      );

      boton.disabled = false;
    }
  });
}