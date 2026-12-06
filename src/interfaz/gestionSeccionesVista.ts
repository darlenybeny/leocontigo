import './gestionSeccionesVista.css';

import type {
  SeccionAdministrador
} from '../administracion/seccionAdministrador';

import {
  obtenerSeccionesAdministrador,
  crearSeccion,
  actualizarNombreSeccion,
  cambiarEstadoSeccion
} from '../administracion/servicioSecciones';

export function mostrarGestionSecciones(
  contenedor: HTMLElement,
  alActualizar: () => void
): void {
  contenedor.innerHTML = `
    <div class="gestion-secciones">
      <div class="gs-encabezado">
        <p>Organiza los grupos escolares de LeoContigo.</p>
        <button type="button" class="gs-boton" data-nueva-seccion>
          + Nueva sección
        </button>
      </div>

      <div class="gs-indicadores">
        <div class="gs-indicador">
          <span>Total de secciones</span>
          <strong data-total>—</strong>
        </div>

        <div class="gs-indicador">
          <span>Activas</span>
          <strong data-activas>—</strong>
        </div>

        <div class="gs-indicador">
          <span>Inactivas</span>
          <strong data-inactivas>—</strong>
        </div>
      </div>

      <form class="gs-formulario" data-formulario hidden>
        <h3 data-titulo-formulario>Nueva sección</h3>

        <div class="gs-campos">
          <label>
            Grado
            <select name="grado" required>
              ${Array.from({ length: 9 }, (_, indice) => {
                const grado = indice + 1;
                return `<option value="${grado}" ${
                  grado === 3 ? 'selected' : ''
                }>${grado}.º grado</option>`;
              }).join('')}
            </select>
          </label>

          <label>
            Nombre de la sección
            <input
              name="seccion"
              type="text"
              maxlength="10"
              placeholder="Ej. A"
              required
            />
          </label>

          <label>
            Año lectivo
            <input
              name="anio"
              type="number"
              min="2026"
              max="32767"
              value="${new Date().getFullYear()}"
              required
            />
          </label>
        </div>

        <div class="gs-acciones">
          <button
            type="button"
            class="gs-boton-secundario"
            data-cancelar
          >
            Cancelar
          </button>

          <button type="submit" class="gs-boton" data-guardar>
            Guardar sección
          </button>
        </div>
      </form>

      <p class="gs-mensaje" data-mensaje role="status"
         aria-live="polite"></p>

      <button
        type="button"
        class="gs-boton-secundario"
        data-reintentar
        hidden
      >
        Reintentar
      </button>

      <div class="gs-listado" data-listado></div>
    </div>
  `;

  const formulario = contenedor.querySelector<HTMLFormElement>(
    '[data-formulario]'
  )!;

  const campoGrado = formulario.querySelector<HTMLSelectElement>(
    '[name="grado"]'
  )!;

  const campoSeccion = formulario.querySelector<HTMLInputElement>(
    '[name="seccion"]'
  )!;

  const campoAnio = formulario.querySelector<HTMLInputElement>(
    '[name="anio"]'
  )!;

  const botonGuardar = formulario.querySelector<HTMLButtonElement>(
    '[data-guardar]'
  )!;

  const botonNueva = contenedor.querySelector<HTMLButtonElement>(
    '[data-nueva-seccion]'
  )!;

  const botonReintentar = contenedor.querySelector<HTMLButtonElement>(
    '[data-reintentar]'
  )!;

  const listado = contenedor.querySelector<HTMLElement>(
    '[data-listado]'
  )!;

  const mensaje = contenedor.querySelector<HTMLElement>(
    '[data-mensaje]'
  )!;

  let seccionEditada: SeccionAdministrador | null = null;
  let ocupado = false;

  function mostrarMensaje(
    texto: string,
    tipo: 'normal' | 'exito' | 'error' = 'normal'
  ): void {
    mensaje.textContent = texto;
    mensaje.dataset.tipo = tipo;
  }

  function actualizarIndicadores(
    secciones: SeccionAdministrador[]
  ): void {
    const activas = secciones.filter(
      (seccion) => seccion.activa
    ).length;

    contenedor.querySelector('[data-total]')!.textContent =
      String(secciones.length);

    contenedor.querySelector('[data-activas]')!.textContent =
      String(activas);

    contenedor.querySelector('[data-inactivas]')!.textContent =
      String(secciones.length - activas);
  }

  function establecerOcupado(valor: boolean): void {
    ocupado = valor;
    botonGuardar.disabled = valor;
    botonNueva.disabled = valor;
    botonReintentar.disabled = valor;

    formulario.querySelectorAll<HTMLButtonElement>(
      'button'
    ).forEach((boton) => {
      boton.disabled = valor;
    });

    listado.querySelectorAll<HTMLButtonElement>(
      'button'
    ).forEach((boton) => {
      boton.disabled = valor;
    });
  }

  function abrirFormulario(
    seccion: SeccionAdministrador | null = null
  ): void {
    if (ocupado) return;

    seccionEditada = seccion;
    formulario.reset();

    formulario.querySelector('[data-titulo-formulario]')!
      .textContent = seccion
        ? 'Editar nombre de sección'
        : 'Nueva sección';

    campoGrado.value = String(seccion?.grado ?? 3);
    campoSeccion.value = seccion?.seccion ?? '';
    campoAnio.value = String(
      seccion?.anio_lectivo ?? new Date().getFullYear()
    );

    campoGrado.disabled = seccion !== null;
    campoAnio.disabled = seccion !== null;

    botonGuardar.textContent = seccion
      ? 'Guardar cambios'
      : 'Guardar sección';

    formulario.hidden = false;
    mostrarMensaje('');
    campoSeccion.focus();
  }

  function cerrarFormulario(): void {
    formulario.hidden = true;
    formulario.reset();
    seccionEditada = null;
  }

  function crearTarjeta(
    seccion: SeccionAdministrador
  ): HTMLElement {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'gs-tarjeta';

    tarjeta.innerHTML = `
      <div class="gs-tarjeta-contenido">
        <div class="gs-icono" aria-hidden="true">🏫</div>

        <div class="gs-informacion">
          <h3 data-nombre></h3>
          <p data-anio></p>
        </div>

        <span class="gs-estado" data-estado></span>
      </div>

      <div class="gs-acciones gs-acciones-tarjeta">
        <button
          type="button"
          class="gs-boton-secundario"
          data-editar
        >
          Editar nombre
        </button>

        <button
          type="button"
          class="gs-boton-estado"
          data-cambiar-estado
        ></button>
      </div>
    `;

    tarjeta.querySelector('[data-nombre]')!.textContent =
      `${seccion.grado}.º grado — Sección ${seccion.seccion}`;

    tarjeta.querySelector('[data-anio]')!.textContent =
      `Año lectivo ${seccion.anio_lectivo}`;

    const estado = tarjeta.querySelector<HTMLElement>(
      '[data-estado]'
    )!;

    estado.textContent = seccion.activa ? 'Activa' : 'Inactiva';
    estado.dataset.activa = String(seccion.activa);

    tarjeta.querySelector('[data-editar]')!
      .addEventListener('click', () => {
        abrirFormulario(seccion);
      });

    const botonEstado = tarjeta.querySelector<HTMLButtonElement>(
      '[data-cambiar-estado]'
    )!;

    botonEstado.textContent = seccion.activa
      ? 'Desactivar'
      : 'Activar';

    botonEstado.dataset.activa = String(seccion.activa);

    botonEstado.addEventListener('click', () => {
      void actualizarEstado(seccion);
    });

    return tarjeta;
  }

  async function cargarSecciones(
    mensajeExito = ''
  ): Promise<void> {
    listado.replaceChildren();
    botonReintentar.hidden = true;
    mostrarMensaje('Cargando secciones...');

    try {
      const secciones = await obtenerSeccionesAdministrador();

      if (!contenedor.isConnected) return;

      actualizarIndicadores(secciones);

      if (secciones.length === 0) {
        const aviso = document.createElement('p');
        aviso.className = 'gs-vacio';
        aviso.textContent = 'Todavía no hay secciones registradas.';
        listado.append(aviso);
      } else {
        secciones.forEach((seccion) => {
          listado.append(crearTarjeta(seccion));
        });
      }

      mostrarMensaje(
        mensajeExito,
        mensajeExito ? 'exito' : 'normal'
      );
    } catch {
      if (!contenedor.isConnected) return;

      ['[data-total]', '[data-activas]', '[data-inactivas]']
        .forEach((selector) => {
          contenedor.querySelector(selector)!.textContent = '—';
        });

      mostrarMensaje(
        mensajeExito
          ? `${mensajeExito} No se pudo actualizar el listado.`
          : 'No se pudieron cargar las secciones.',
        'error'
      );

      botonReintentar.hidden = false;
    }
  }

  async function guardarSeccion(): Promise<void> {
    if (ocupado) return;

    establecerOcupado(true);
    mostrarMensaje('Guardando sección...');

    try {
      if (seccionEditada) {
        await actualizarNombreSeccion(
          seccionEditada.id,
          campoSeccion.value
        );
      } else {
        await crearSeccion({
          grado: Number(campoGrado.value),
          seccion: campoSeccion.value,
          anio_lectivo: Number(campoAnio.value)
        });
      }

      if (!contenedor.isConnected) return;

      cerrarFormulario();
      alActualizar();

      await cargarSecciones(
        '¡Sección guardada correctamente!'
      );
    } catch (error) {
      if (!contenedor.isConnected) return;

      mostrarMensaje(
        error instanceof Error
          ? error.message
          : 'No se pudo guardar la sección.',
        'error'
      );
    } finally {
      establecerOcupado(false);
    }
  }

  async function actualizarEstado(
    seccion: SeccionAdministrador
  ): Promise<void> {
    if (ocupado) return;

    const nuevoEstado = !seccion.activa;

    const confirmacion = nuevoEstado
      ? `¿Deseas activar la sección ${seccion.seccion}?`
      : `¿Deseas desactivar la sección ${seccion.seccion}?
Esto puede afectar el acceso de los docentes y estudiantes asociados.`;

    if (!window.confirm(confirmacion)) return;

    cerrarFormulario();
    establecerOcupado(true);
    mostrarMensaje('Actualizando sección...');

    try {
      await cambiarEstadoSeccion(
        seccion.id,
        nuevoEstado
      );

      if (!contenedor.isConnected) return;

      alActualizar();

      await cargarSecciones(
        nuevoEstado
          ? '¡Sección activada correctamente!'
          : 'Sección desactivada correctamente.'
      );
    } catch (error) {
      if (!contenedor.isConnected) return;

      mostrarMensaje(
        error instanceof Error
          ? error.message
          : 'No se pudo actualizar la sección.',
        'error'
      );
    } finally {
      establecerOcupado(false);
    }
  }

  botonNueva.addEventListener('click', () => {
    abrirFormulario();
  });

  formulario.querySelector('[data-cancelar]')!
    .addEventListener('click', cerrarFormulario);

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    void guardarSeccion();
  });

  botonReintentar.addEventListener('click', async () => {
    if (ocupado) return;

    establecerOcupado(true);

    try {
      await cargarSecciones();
    } finally {
      establecerOcupado(false);
    }
  });

  establecerOcupado(true);

  void cargarSecciones().finally(() => {
    establecerOcupado(false);
  });
}