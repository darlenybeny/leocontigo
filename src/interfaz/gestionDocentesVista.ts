import {
  obtenerDocentesAdministrador,
  actualizarDatosDocente,
  cambiarEstadoDocente
} from "../administracion/servicioDocentes";

import {
  registrarDocente
} from "../administracion/servicioRegistroDocente";

import type {
  DocenteAdministrador
} from "../administracion/docenteAdministrador";

import "./gestionDocentesVista.css";

export function mostrarGestionDocentes(
  contenedor: HTMLElement,
  alActualizar: () => void
): void {
  let docentes: DocenteAdministrador[] = [];
  let ocupado = false;
  let docenteEditado: string | null = null;

  contenedor.innerHTML = `
    <div class="gd-panel">
      <p class="gd-descripcion">
        Administra las cuentas de los educadores de LeoContigo.
      </p>

      <div class="gd-indicadores">
        <div class="gd-indicador">
          <span>Total docentes</span>
          <strong id="gd-total">—</strong>
        </div>

        <div class="gd-indicador gd-indicador-activo">
          <span>Activos</span>
          <strong id="gd-activos">—</strong>
        </div>

        <div class="gd-indicador gd-indicador-inactivo">
          <span>Inactivos</span>
          <strong id="gd-inactivos">—</strong>
        </div>
      </div>

      <form class="gd-formulario" id="gd-formulario">
        <h3 id="gd-titulo-formulario">
          Registrar nuevo docente
        </h3>

        <div class="gd-campos">
          <label>
            Nombres
            <input
              name="nombres"
              type="text"
              maxlength="100"
              placeholder="Ej. María"
              required
            />
          </label>

          <label>
            Apellidos
            <input
              name="apellidos"
              type="text"
              maxlength="100"
              placeholder="Ej. López"
              required
            />
          </label>

          <label id="gd-campo-correo">
            Correo electrónico
            <input
              name="correo"
              type="email"
              maxlength="254"
              placeholder="docente@ejemplo.com"
              autocomplete="off"
              required
            />
          </label>

          <label id="gd-campo-contrasena">
            Contraseña
            <input
              name="contrasena"
              type="password"
              minlength="8"
              maxlength="72"
              placeholder="Mínimo 8 caracteres"
              autocomplete="new-password"
              required
            />
          </label>
        </div>

        <div class="gd-acciones">
          <button
            class="gd-boton gd-boton-principal"
            type="submit"
            id="gd-guardar"
          >
            Registrar docente
          </button>

          <button
            class="gd-boton gd-boton-secundario"
            type="button"
            id="gd-cancelar"
            hidden
          >
            Cancelar edición
          </button>
        </div>
      </form>

      <p
        id="gd-mensaje"
        class="gd-mensaje"
        role="status"
        aria-live="polite"
        hidden
      ></p>

      <div class="gd-listado">
        <h3>Docentes registrados</h3>

        <div id="gd-lista" aria-live="polite">
          <p>Cargando docentes...</p>
        </div>

        <button
          type="button"
          class="gd-boton gd-boton-secundario"
          id="gd-reintentar"
          hidden
        >
          Reintentar
        </button>
      </div>
    </div>
  `;

  const formulario = contenedor.querySelector<HTMLFormElement>(
    "#gd-formulario"
  )!;

  const lista = contenedor.querySelector<HTMLElement>(
    "#gd-lista"
  )!;

  const mensaje = contenedor.querySelector<HTMLElement>(
    "#gd-mensaje"
  )!;

  const guardar = contenedor.querySelector<HTMLButtonElement>(
    "#gd-guardar"
  )!;

  const cancelar = contenedor.querySelector<HTMLButtonElement>(
    "#gd-cancelar"
  )!;

  const reintentar = contenedor.querySelector<HTMLButtonElement>(
    "#gd-reintentar"
  )!;

  const titulo = contenedor.querySelector<HTMLElement>(
    "#gd-titulo-formulario"
  )!;

  const campoCorreo = contenedor.querySelector<HTMLElement>(
    "#gd-campo-correo"
  )!;

  const campoContrasena = contenedor.querySelector<HTMLElement>(
    "#gd-campo-contrasena"
  )!;

  const nombres = formulario.elements.namedItem(
    "nombres"
  ) as HTMLInputElement;

  const apellidos = formulario.elements.namedItem(
    "apellidos"
  ) as HTMLInputElement;

  const correo = formulario.elements.namedItem(
    "correo"
  ) as HTMLInputElement;

  const contrasena = formulario.elements.namedItem(
    "contrasena"
  ) as HTMLInputElement;

  function mostrarMensaje(
    texto: string,
    tipo: "exito" | "error"
  ): void {
    mensaje.textContent = texto;
    mensaje.className = `gd-mensaje gd-mensaje-${tipo}`;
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

    nombres.disabled = valor;
    apellidos.disabled = valor;
    correo.disabled = valor || docenteEditado !== null;
    contrasena.disabled = valor || docenteEditado !== null;
  }

  function actualizarIndicadores(): void {
    const activos = docentes.filter(
      (docente) => docente.activo
    ).length;

    contenedor.querySelector("#gd-total")!.textContent =
      String(docentes.length);

    contenedor.querySelector("#gd-activos")!.textContent =
      String(activos);

    contenedor.querySelector("#gd-inactivos")!.textContent =
      String(docentes.length - activos);
  }

  function restablecerFormulario(): void {
    docenteEditado = null;
    formulario.reset();

    titulo.textContent = "Registrar nuevo docente";
    guardar.textContent = "Registrar docente";

    campoCorreo.hidden = false;
    campoContrasena.hidden = false;

    correo.required = true;
    contrasena.required = true;

    correo.disabled = ocupado;
    contrasena.disabled = ocupado;

    cancelar.hidden = true;
  }

  function iniciarEdicion(
    docente: DocenteAdministrador
  ): void {
    if (ocupado) return;

    limpiarMensaje();
    formulario.reset();

    docenteEditado = docente.id;

    nombres.value = docente.nombres;
    apellidos.value = docente.apellidos;

    titulo.textContent = "Editar datos del docente";
    guardar.textContent = "Guardar cambios";

    campoCorreo.hidden = true;
    campoContrasena.hidden = true;

    correo.required = false;
    contrasena.required = false;

    correo.disabled = true;
    contrasena.disabled = true;

    cancelar.hidden = false;

    formulario.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

    nombres.focus();
  }

  function crearTarjetaDocente(
    docente: DocenteAdministrador
  ): HTMLElement {
    const tarjeta = document.createElement("article");
    tarjeta.className = "gd-docente";

    const avatar = document.createElement("div");
    avatar.className = "gd-avatar";

    avatar.textContent = (
      docente.nombres.charAt(0) +
      docente.apellidos.charAt(0)
    ).toUpperCase();

    const informacion = document.createElement("div");
    informacion.className = "gd-informacion";

    const nombre = document.createElement("strong");

    nombre.textContent =
      `${docente.nombres} ${docente.apellidos}`;

    const estado = document.createElement("span");

    estado.className = docente.activo
      ? "gd-estado gd-estado-activo"
      : "gd-estado gd-estado-inactivo";

    estado.textContent = docente.activo
      ? "● Activo"
      : "● Inactivo";

    informacion.append(nombre, estado);

    const acciones = document.createElement("div");
    acciones.className = "gd-acciones-docente";

    const editar = document.createElement("button");
    editar.type = "button";
    editar.className = "gd-boton gd-boton-secundario";
    editar.textContent = "Editar";
    editar.disabled = ocupado;

    editar.addEventListener("click", () => {
      iniciarEdicion(docente);
    });

    const cambiarEstado = document.createElement("button");
    cambiarEstado.type = "button";

    cambiarEstado.className = docente.activo
      ? "gd-boton gd-boton-peligro"
      : "gd-boton gd-boton-reactivar";

    cambiarEstado.textContent = docente.activo
      ? "Desactivar"
      : "Reactivar";

    cambiarEstado.disabled = ocupado;

    cambiarEstado.addEventListener("click", () => {
      void gestionarEstado(docente);
    });

    acciones.append(editar, cambiarEstado);

    tarjeta.append(avatar, informacion, acciones);

    return tarjeta;
  }

  function renderizarDocentes(): void {
    lista.replaceChildren();

    actualizarIndicadores();

    if (docentes.length === 0) {
      const vacio = document.createElement("p");

      vacio.className = "gd-vacio";
      vacio.textContent = "Todavía no hay docentes registrados.";

      lista.append(vacio);
      return;
    }

    docentes.forEach((docente) => {
      lista.append(crearTarjetaDocente(docente));
    });
  }

  async function cargarDocentes(): Promise<void> {
    reintentar.hidden = true;

    lista.textContent = "Cargando docentes...";

    try {
      docentes = await obtenerDocentesAdministrador();

      renderizarDocentes();
    } catch {
      lista.textContent = "No se pudieron cargar los docentes.";
      reintentar.hidden = false;

      contenedor.querySelector("#gd-total")!.textContent = "—";
      contenedor.querySelector("#gd-activos")!.textContent = "—";
      contenedor.querySelector("#gd-inactivos")!.textContent = "—";
    }
  }

  async function gestionarEstado(
    docente: DocenteAdministrador
  ): Promise<void> {
    if (ocupado) return;

    const nuevoEstado = !docente.activo;

    const accion = nuevoEstado
      ? "reactivar"
      : "desactivar";

    const confirmado = window.confirm(
      `¿Deseas ${accion} a ${docente.nombres} ${docente.apellidos}?`
    );

    if (!confirmado) return;

    limpiarMensaje();
    establecerOcupado(true);

    try {
      await cambiarEstadoDocente(
        docente.id,
        nuevoEstado
      );

      if (docenteEditado === docente.id) {
        restablecerFormulario();
      }

      mostrarMensaje(
        nuevoEstado
          ? "Docente reactivado correctamente."
          : "Docente desactivado correctamente.",
        "exito"
      );

      await cargarDocentes();
      alActualizar();
    } catch (error) {
      mostrarMensaje(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el docente.",
        "error"
      );
    } finally {
      establecerOcupado(false);
    }
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (ocupado) return;

    limpiarMensaje();

    const datos = {
      nombres: nombres.value.trim(),
      apellidos: apellidos.value.trim()
    };

    if (!datos.nombres || !datos.apellidos) {
      mostrarMensaje(
        "Ingresa los nombres y apellidos del docente.",
        "error"
      );
      return;
    }

    const datosRegistro = {
      ...datos,
      correo: correo.value.trim(),
      contrasena: contrasena.value
    };

    if (
      docenteEditado === null &&
      (
        datosRegistro.contrasena.trim().length < 8 ||
        new TextEncoder().encode(
          datosRegistro.contrasena
        ).length > 72
      )
    ) {
      mostrarMensaje(
        "La contraseña debe tener al menos 8 caracteres y no superar 72 bytes.",
        "error"
      );
      return;
    }

    establecerOcupado(true);

    try {
      if (docenteEditado !== null) {
        await actualizarDatosDocente(
          docenteEditado,
          datos
        );

        mostrarMensaje(
          "Datos del docente actualizados correctamente.",
          "exito"
        );
      } else {
        await registrarDocente(datosRegistro);

        mostrarMensaje(
          "Docente registrado correctamente.",
          "exito"
        );
      }

      restablecerFormulario();

      await cargarDocentes();

      alActualizar();
    } catch (error) {
      mostrarMensaje(
        error instanceof Error
          ? error.message
          : "No se pudo completar la operación.",
        "error"
      );
    } finally {
      contrasena.value = "";
      establecerOcupado(false);
    }
  });

  cancelar.addEventListener("click", () => {
    restablecerFormulario();
    limpiarMensaje();
  });

  reintentar.addEventListener("click", async () => {
    if (ocupado) return;

    establecerOcupado(true);

    try {
      await cargarDocentes();
    } finally {
      establecerOcupado(false);
    }
  });

  establecerOcupado(true);

  void cargarDocentes().finally(() => {
    establecerOcupado(false);
  });
}