import {
  obtenerAsignacionesAdministrador,
  crearAsignacion,
  retirarAsignacion
} from "../administracion/servicioAsignaciones";

import {
  obtenerDocentesAdministrador
} from "../administracion/servicioDocentes";

import {
  obtenerSeccionesAdministrador
} from "../administracion/servicioSecciones";

import type {
  AsignacionDocente
} from "../administracion/asignacionDocente";

import type {
  DocenteAdministrador
} from "../administracion/docenteAdministrador";

import type {
  SeccionAdministrador
} from "../administracion/seccionAdministrador";

import "./gestionAsignacionesVista.css";

export function mostrarGestionAsignaciones(
  contenedor: HTMLElement
): () => Promise<void> {
  let docentes: DocenteAdministrador[] = [];
  let secciones: SeccionAdministrador[] = [];
  let asignaciones: AsignacionDocente[] = [];
  let ocupado = false;
  let datosDisponibles = false;
  let recargaPendiente = false;

  contenedor.innerHTML = `
    <div class="ga-panel">
      <p class="ga-descripcion">
        Vincula a los docentes con las secciones
        que estarán bajo su responsabilidad.
      </p>

      <div class="ga-indicadores">
        <div class="ga-indicador">
          <span>Asignaciones</span>
          <strong id="ga-total">—</strong>
        </div>

        <div class="ga-indicador ga-indicador-activo">
          <span>Docentes asignados</span>
          <strong id="ga-asignados">—</strong>
        </div>

        <div class="ga-indicador ga-indicador-pendiente">
          <span>Sin asignación activa</span>
          <strong id="ga-pendientes">—</strong>
        </div>
      </div>

      <form class="ga-formulario" id="ga-formulario">
        <h3>Nueva asignación</h3>

        <div class="ga-campos">
          <label>
            Seleccionar docente
            <select name="docente" required>
              <option value="">Selecciona un docente</option>
            </select>
          </label>

          <label>
            Seleccionar sección
            <select name="seccion" required>
              <option value="">Selecciona una sección</option>
            </select>
          </label>
        </div>

        <p class="ga-ayuda">
          Solo puedes asignar docentes y secciones activos.
        </p>

        <div class="ga-acciones">
          <button
            type="submit"
            class="ga-boton ga-boton-principal"
            id="ga-guardar"
          >
            Asignar sección
          </button>
        </div>
      </form>

      <p
        id="ga-mensaje"
        class="ga-mensaje"
        role="status"
        aria-live="polite"
        hidden
      ></p>

      <div class="ga-listado">
        <h3>Asignaciones actuales</h3>

        <div id="ga-lista" aria-live="polite">
          <p>Cargando asignaciones...</p>
        </div>

        <button
          type="button"
          id="ga-reintentar"
          class="ga-boton ga-boton-secundario"
          hidden
        >
          Reintentar
        </button>
      </div>
    </div>
  `;

  const formulario = contenedor.querySelector<HTMLFormElement>(
    "#ga-formulario"
  )!;

  const lista = contenedor.querySelector<HTMLElement>(
    "#ga-lista"
  )!;

  const mensaje = contenedor.querySelector<HTMLElement>(
    "#ga-mensaje"
  )!;

  const guardar = contenedor.querySelector<HTMLButtonElement>(
    "#ga-guardar"
  )!;

  const reintentar = contenedor.querySelector<HTMLButtonElement>(
    "#ga-reintentar"
  )!;

  const selectorDocente = formulario.elements.namedItem(
    "docente"
  ) as HTMLSelectElement;

  const selectorSeccion = formulario.elements.namedItem(
    "seccion"
  ) as HTMLSelectElement;

  function mostrarMensaje(
    texto: string,
    tipo: "exito" | "error"
  ): void {
    mensaje.textContent = texto;
    mensaje.className = `ga-mensaje ga-mensaje-${tipo}`;
    mensaje.hidden = false;
  }

  function limpiarMensaje(): void {
    mensaje.textContent = "";
    mensaje.hidden = true;
  }

  function establecerOcupado(valor: boolean): void {
    ocupado = valor;

    contenedor
      .querySelectorAll<HTMLButtonElement>("button")
      .forEach((boton) => {
        boton.disabled = valor;
      });

    selectorDocente.disabled =
      valor || !datosDisponibles;

    selectorSeccion.disabled =
      valor || !datosDisponibles;

    guardar.disabled =
      valor ||
      !datosDisponibles ||
      !docentes.some((docente) => docente.activo) ||
      !secciones.some((seccion) => seccion.activa);
  }

  function nombreDocente(
    docente: DocenteAdministrador
  ): string {
    return `${docente.nombres} ${docente.apellidos}`;
  }

  function nombreSeccion(
    seccion: SeccionAdministrador
  ): string {
    return `${seccion.grado}.º grado — ${seccion.seccion} · ${seccion.anio_lectivo}`;
  }

  function actualizarSelectores(): void {
    const docenteSeleccionado = selectorDocente.value;
    const seccionSeleccionada = selectorSeccion.value;

    selectorDocente.replaceChildren(
      new Option("Selecciona un docente", "")
    );

    selectorSeccion.replaceChildren(
      new Option("Selecciona una sección", "")
    );

    docentes
      .filter((docente) => docente.activo)
      .forEach((docente) => {
        selectorDocente.add(
          new Option(
            nombreDocente(docente),
            docente.id
          )
        );
      });

    secciones
      .filter((seccion) => seccion.activa)
      .forEach((seccion) => {
        selectorSeccion.add(
          new Option(
            nombreSeccion(seccion),
            String(seccion.id)
          )
        );
      });

    selectorDocente.value = docenteSeleccionado;
    selectorSeccion.value = seccionSeleccionada;

    if (selectorDocente.selectedIndex < 0) {
      selectorDocente.selectedIndex = 0;
    }

    if (selectorSeccion.selectedIndex < 0) {
      selectorSeccion.selectedIndex = 0;
    }
  }

  function actualizarIndicadores(): void {
    const docentesActivos = docentes.filter(
      (docente) => docente.activo
    );

    const idsDocentesActivos = new Set(
      docentesActivos.map((docente) => docente.id)
    );

    const idsSeccionesActivas = new Set(
      secciones
        .filter((seccion) => seccion.activa)
        .map((seccion) => seccion.id)
    );

    const docentesAsignados = new Set(
      asignaciones
        .filter((asignacion) =>
          idsDocentesActivos.has(asignacion.docente_id) &&
          idsSeccionesActivas.has(asignacion.seccion_id)
        )
        .map((asignacion) => asignacion.docente_id)
    );

    contenedor.querySelector("#ga-total")!.textContent =
      String(asignaciones.length);

    contenedor.querySelector("#ga-asignados")!.textContent =
      String(docentesAsignados.size);

    contenedor.querySelector("#ga-pendientes")!.textContent =
      String(docentesActivos.length - docentesAsignados.size);
  }

  function crearTarjetaAsignacion(
    asignacion: AsignacionDocente
  ): HTMLElement {
    const docente = docentes.find(
      (elemento) => elemento.id === asignacion.docente_id
    );

    const seccion = secciones.find(
      (elemento) => elemento.id === asignacion.seccion_id
    );

    const tarjeta = document.createElement("article");
    tarjeta.className = "ga-asignacion";

    const avatar = document.createElement("div");
    avatar.className = "ga-avatar";

    avatar.textContent = docente
      ? (
          docente.nombres.charAt(0) +
          docente.apellidos.charAt(0)
        ).toUpperCase()
      : "?";

    const informacion = document.createElement("div");
    informacion.className = "ga-informacion";

    const nombre = document.createElement("strong");

    nombre.textContent = docente
      ? nombreDocente(docente)
      : "Docente no disponible";

    const detalle = document.createElement("span");

    detalle.textContent = seccion
      ? nombreSeccion(seccion)
      : "Sección no disponible";

    const estado = document.createElement("span");

    const activa =
      docente?.activo === true &&
      seccion?.activa === true;

    estado.className = activa
      ? "ga-estado ga-estado-activo"
      : "ga-estado ga-estado-inactivo";

    estado.textContent = activa
      ? "● Asignación activa"
      : "● Docente o sección inactivos";

    informacion.append(nombre, detalle, estado);

    const retirar = document.createElement("button");

    retirar.type = "button";
    retirar.className = "ga-boton ga-boton-peligro";
    retirar.textContent = "Retirar asignación";
    retirar.disabled = ocupado;

    retirar.addEventListener("click", () => {
      void gestionarRetiro(asignacion);
    });

    tarjeta.append(avatar, informacion, retirar);

    return tarjeta;
  }

  function renderizarAsignaciones(): void {
    lista.replaceChildren();

    actualizarIndicadores();

    if (asignaciones.length === 0) {
      const vacio = document.createElement("p");

      vacio.className = "ga-vacio";
      vacio.textContent = "Todavía no hay asignaciones registradas.";

      lista.append(vacio);
      return;
    }

    asignaciones.forEach((asignacion) => {
      lista.append(crearTarjetaAsignacion(asignacion));
    });
  }

  async function cargarDatos(): Promise<void> {
    reintentar.hidden = true;
    datosDisponibles = false;

    lista.textContent = "Cargando asignaciones...";

    try {
      const resultado = await Promise.all([
        obtenerDocentesAdministrador(),
        obtenerSeccionesAdministrador(),
        obtenerAsignacionesAdministrador()
      ]);

      docentes = resultado[0];
      secciones = resultado[1];
      asignaciones = resultado[2];

      datosDisponibles = true;

      actualizarSelectores();
      renderizarAsignaciones();
    } catch {
      lista.textContent =
        "No se pudieron cargar las asignaciones.";

      reintentar.hidden = false;

      contenedor.querySelector("#ga-total")!.textContent = "—";
      contenedor.querySelector("#ga-asignados")!.textContent = "—";
      contenedor.querySelector("#ga-pendientes")!.textContent = "—";
    }
  }

  async function actualizar(): Promise<void> {
    if (ocupado) {
      recargaPendiente = true;
      return;
    }

    establecerOcupado(true);

    try {
      do {
        recargaPendiente = false;
        await cargarDatos();
      } while (recargaPendiente);
    } finally {
      establecerOcupado(false);
    }
  }

  async function finalizarOperacion(): Promise<void> {
    establecerOcupado(false);

    if (recargaPendiente) {
      await actualizar();
    }
  }

  async function gestionarRetiro(
    asignacion: AsignacionDocente
  ): Promise<void> {
    if (ocupado || !datosDisponibles) return;

    const docente = docentes.find(
      (elemento) => elemento.id === asignacion.docente_id
    );

    const seccion = secciones.find(
      (elemento) => elemento.id === asignacion.seccion_id
    );

    const nombre = docente
      ? nombreDocente(docente)
      : "este docente";

    const detalle = seccion
      ? nombreSeccion(seccion)
      : "esta sección";

    const confirmado = window.confirm(
      `¿Deseas retirar la asignación de ${nombre} a ${detalle}? El docente perderá el acceso a esta sección.`
    );

    if (!confirmado) return;

    limpiarMensaje();
    establecerOcupado(true);

    try {
      await retirarAsignacion(
        asignacion.docente_id,
        asignacion.seccion_id
      );

      mostrarMensaje(
        "Asignación retirada correctamente.",
        "exito"
      );

      await cargarDatos();
    } catch (error) {
      mostrarMensaje(
        error instanceof Error
          ? error.message
          : "No se pudo retirar la asignación.",
        "error"
      );
    } finally {
      await finalizarOperacion();
    }
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (ocupado || !datosDisponibles) return;

    limpiarMensaje();

    const docenteId = selectorDocente.value;
    const seccionId = Number(selectorSeccion.value);

    const docenteValido = docentes.some(
      (docente) =>
        docente.id === docenteId && docente.activo
    );

    const seccionValida = secciones.some(
      (seccion) =>
        seccion.id === seccionId && seccion.activa
    );

    if (!docenteValido || !seccionValida) {
      mostrarMensaje(
        "Selecciona un docente y una sección activos.",
        "error"
      );
      return;
    }

    const duplicada = asignaciones.some(
      (asignacion) =>
        asignacion.docente_id === docenteId &&
        asignacion.seccion_id === seccionId
    );

    if (duplicada) {
      mostrarMensaje(
        "El docente ya está asignado a esta sección.",
        "error"
      );
      return;
    }

    establecerOcupado(true);

    try {
      await crearAsignacion({
        docente_id: docenteId,
        seccion_id: seccionId
      });

      formulario.reset();

      mostrarMensaje(
        "Sección asignada correctamente.",
        "exito"
      );

      await cargarDatos();
    } catch (error) {
      mostrarMensaje(
        error instanceof Error
          ? error.message
          : "No se pudo crear la asignación.",
        "error"
      );
    } finally {
      await finalizarOperacion();
    }
  });

  reintentar.addEventListener("click", () => {
    void actualizar();
  });

  void actualizar();

  return actualizar;
}