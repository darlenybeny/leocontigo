
import './formularioRegistroEstudiante.css';

import type { SeccionDocente } from '../docentes/seccionDocente';
import { registrarEstudiante } from '../docentes/servicioRegistroEstudiante';

export function mostrarFormularioRegistroEstudiante(
  contenedor: HTMLElement,
  secciones: readonly SeccionDocente[],
  alRegistrar: () => void,
  alCancelar: () => void
): void {
  contenedor.innerHTML = `
    <section class="registro-estudiante">
      <header class="registro-encabezado">
        <span class="registro-icono" aria-hidden="true">👤</span>

        <div>
          <h2>Registrar estudiante</h2>
          <p>¡Un nuevo pequeño lector se une a la aventura!</p>
        </div>
      </header>

      <form class="registro-formulario">

        <h3>Datos personales</h3>

        <div class="registro-fila">
          <label>
            Nombres
            <input
              name="nombres"
              type="text"
              placeholder="Ej. Mateo Daniel"
              maxlength="100"
              required
            />
          </label>

          <label>
            Apellidos
            <input
              name="apellidos"
              type="text"
              placeholder="Ej. Pérez López"
              maxlength="100"
              required
            />
          </label>
        </div>

        <label>
          Sección asignada
          <select name="seccionId" required>
            <option value="">Seleccionar sección</option>
          </select>
        </label>

        <h3>Datos de acceso</h3>

        <label>
          Nombre de usuario
          <input
            name="usuario"
            type="text"
            placeholder="Ej. mateo2026"
            minlength="4"
            maxlength="20"
            pattern="[a-zA-Z0-9]{4,20}"
            autocomplete="off"
            required
          />
          <small>
            Entre 4 y 20 caracteres, solo letras y números.
          </small>
        </label>

        <label>
          Contraseña
          <input
            name="contrasena"
            type="password"
            placeholder="Mínimo 8 caracteres"
            minlength="8"
            autocomplete="new-password"
            required
          />
        </label>

        <label class="registro-ver-contrasena">
          <input type="checkbox" data-ver-contrasena />
          Mostrar contraseña
        </label>

        <div class="registro-aviso">
          🔐 Comparte las credenciales de acceso de forma
          privada con el estudiante o su encargado.
        </div>

        <p class="registro-mensaje" role="alert"></p>

        <div class="registro-acciones">
          <button
            type="button"
            class="registro-cancelar"
          >
            Cancelar
          </button>

          <button
            type="submit"
            class="registro-guardar"
          >
            Registrar estudiante
          </button>
        </div>

      </form>
    </section>
  `;

  const formulario =
    contenedor.querySelector<HTMLFormElement>('form')!;

  const selector =
    formulario.querySelector<HTMLSelectElement>(
      '[name="seccionId"]'
    )!;

  const mensaje =
    formulario.querySelector<HTMLElement>(
      '.registro-mensaje'
    )!;

  const guardar =
    formulario.querySelector<HTMLButtonElement>(
      '.registro-guardar'
    )!;

  const cancelar =
    formulario.querySelector<HTMLButtonElement>(
      '.registro-cancelar'
    )!;

  const contrasena =
    formulario.querySelector<HTMLInputElement>(
      '[name="contrasena"]'
    )!;

  const verContrasena =
    formulario.querySelector<HTMLInputElement>(
      '[data-ver-contrasena]'
    )!;

  const seccionesActivas = secciones.filter(
    (seccion) => seccion.activa
  );

  seccionesActivas.forEach((seccion) => {
    const opcion = document.createElement('option');

    opcion.value = String(seccion.id);
    opcion.textContent =
      `${seccion.grado}.º grado — Sección ${seccion.seccion}`;

    selector.appendChild(opcion);
  });

  if (seccionesActivas.length === 1) {
    selector.value = String(seccionesActivas[0].id);
  }

  if (seccionesActivas.length === 0) {
    guardar.disabled = true;
    mensaje.textContent = 'No tienes secciones activas asignadas.';
  }

  verContrasena.addEventListener('change', () => {
    contrasena.type = verContrasena.checked
      ? 'text'
      : 'password';
  });

  cancelar.addEventListener('click', alCancelar);

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    if (guardar.disabled) {
      return;
    }

    const datos = new FormData(formulario);

    const nombres = String(datos.get('nombres') ?? '').trim();
    const apellidos = String(datos.get('apellidos') ?? '').trim();
    const usuario = String(datos.get('usuario') ?? '')
      .trim()
      .toLowerCase();

    const seccionId = Number(datos.get('seccionId'));

    if (!nombres || !apellidos) {
      mensaje.textContent = 'Completa los datos personales.';
      return;
    }

    if (!seccionesActivas.some(
      (seccion) => seccion.id === seccionId
    )) {
      mensaje.textContent = 'Selecciona una sección válida.';
      return;
    }

    guardar.disabled = true;
    cancelar.disabled = true;
    guardar.textContent = 'Registrando...';
    mensaje.textContent = '';

    try {
      await registrarEstudiante({
        nombres,
        apellidos,
        usuario,
        contrasena: contrasena.value,
        seccionId,
      });
    } catch (error) {
      mensaje.textContent = error instanceof Error
        ? error.message
        : 'No se pudo registrar al estudiante.';

      guardar.disabled = false;
      cancelar.disabled = false;
      guardar.textContent = 'Registrar estudiante';

      return;
    }

    formulario.reset();
    contrasena.type = 'password';
    alRegistrar();
  });
}
