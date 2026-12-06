import './gestionLecturasVista.css';

import {
  obtenerLecturasAdministrador,
  obtenerDetalleLecturaAdministrador,
  crearLecturaAdministrador,
  editarLecturaAdministrador,
  cambiarPublicacionLectura,
} from '../administracion/servicioLecturas';

import type {
  LecturaAdministrador,
  DatosLecturaAdministrador,
  DatosPreguntaAdministrador,
  DetalleLecturaAdministrador,
} from '../administracion/lecturaAdministrador';

const MAXIMO_PREGUNTAS = 20;
const MINIMO_OPCIONES = 2;
const MAXIMO_OPCIONES = 4;

const IMAGEN_PREDETERMINADA =
  '/images/mascota-lectora.png';

interface PreguntaFormulario {
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
}

function crearPreguntaVacia(): PreguntaFormulario {
  return {
    enunciado: '',
    opciones: ['', '', ''],
    correcta: 0,
    explicacion: '',
  };
}

function crearElemento<K extends keyof HTMLElementTagNameMap>(
  etiqueta: K,
  clase: string,
  contenido?: string,
): HTMLElementTagNameMap[K] {
  const elemento = document.createElement(etiqueta);
  elemento.className = clase;

  if (contenido !== undefined) {
    elemento.textContent = contenido;
  }

  return elemento;
}

function crearBoton(
  texto: string,
  clase: string,
  accion: () => void,
): HTMLButtonElement {
  const boton = crearElemento('button', clase, texto);
  boton.type = 'button';
  boton.addEventListener('click', accion);

  return boton;
}

function obtenerMensajeError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Ocurrio un error inesperado.';
}

function crearCampo(
  etiqueta: string,
  control: HTMLElement,
): HTMLLabelElement {
  const campo = crearElemento('label', 'gl-campo');

  campo.append(
    crearElemento('span', 'gl-etiqueta', etiqueta),
    control,
  );

  return campo;
}

function crearEntrada(
  valor: string,
  placeholder: string,
): HTMLInputElement {
  const entrada = crearElemento('input', 'gl-input');

  entrada.type = 'text';
  entrada.value = valor;
  entrada.placeholder = placeholder;
  entrada.required = true;

  return entrada;
}

function crearAreaTexto(
  valor: string,
  placeholder: string,
  filas: number,
): HTMLTextAreaElement {
  const area = crearElemento('textarea', 'gl-input');

  area.value = valor;
  area.placeholder = placeholder;
  area.rows = filas;
  area.required = true;

  return area;
}

export function mostrarGestionLecturas(
  contenedor: HTMLElement,
  alActualizar: () => void,
): void {
  let lecturas: LecturaAdministrador[] = [];
  let ocupado = false;

  contenedor.innerHTML = `
    <div class="gl-modulo">
      <div class="gl-encabezado">
        <div>
          <h3>Biblioteca educativa</h3>
          <p>Administra las historias y sus desafios
          de comprension lectora.</p>
        </div>

        <button
          type="button"
          class="gl-boton gl-primario"
          data-gl-nueva
        >
          + Nueva lectura
        </button>
      </div>

      <div class="gl-indicadores">
        <div class="gl-indicador">
          <span>Total de lecturas</span>
          <strong data-gl-total>—</strong>
        </div>

        <div class="gl-indicador gl-indicador-verde">
          <span>Publicadas</span>
          <strong data-gl-publicadas>—</strong>
        </div>

        <div class="gl-indicador gl-indicador-naranja">
          <span>Borradores</span>
          <strong data-gl-borradores>—</strong>
        </div>
      </div>

      <div
        class="gl-mensaje"
        role="status"
        aria-live="polite"
        data-gl-mensaje
        hidden
      ></div>

      <div data-gl-editor hidden></div>

      <div class="gl-filtros">
        <input
          type="search"
          class="gl-input"
          placeholder="Buscar lectura..."
          aria-label="Buscar lectura"
          data-gl-buscar
        >

        <select
          class="gl-input"
          aria-label="Filtrar por grado"
          data-gl-grado
        >
          <option value="">Todos los grados</option>
        </select>

        <select
          class="gl-input"
          aria-label="Filtrar por publicacion"
          data-gl-estado
        >
          <option value="">Todos los estados</option>
          <option value="publicada">Publicadas</option>
          <option value="borrador">Borradores</option>
        </select>
      </div>

      <div
        class="gl-listado"
        data-gl-listado
        aria-live="polite"
      ></div>
    </div>
  `;

  const botonNueva =
    contenedor.querySelector<HTMLButtonElement>(
      '[data-gl-nueva]',
    )!;

  const mensaje =
    contenedor.querySelector<HTMLElement>(
      '[data-gl-mensaje]',
    )!;

  const editor =
    contenedor.querySelector<HTMLElement>(
      '[data-gl-editor]',
    )!;

  const listado =
    contenedor.querySelector<HTMLElement>(
      '[data-gl-listado]',
    )!;

  const buscar =
    contenedor.querySelector<HTMLInputElement>(
      '[data-gl-buscar]',
    )!;

  const filtroGrado =
    contenedor.querySelector<HTMLSelectElement>(
      '[data-gl-grado]',
    )!;

  const filtroEstado =
    contenedor.querySelector<HTMLSelectElement>(
      '[data-gl-estado]',
    )!;

  for (let grado = 1; grado <= 9; grado++) {
    const opcion = document.createElement('option');

    opcion.value = String(grado);
    opcion.textContent = `${grado}.º grado`;

    filtroGrado.append(opcion);
  }

  function mostrarMensaje(
    texto: string,
    tipo: 'exito' | 'error' | 'info',
  ): void {
    mensaje.textContent = texto;
    mensaje.className = `gl-mensaje gl-mensaje-${tipo}`;
    mensaje.hidden = false;
  }

  function limpiarMensaje(): void {
    mensaje.hidden = true;
    mensaje.textContent = '';
  }

  function actualizarControles(): void {
    botonNueva.disabled = ocupado || !editor.hidden;

    listado
      .querySelectorAll<HTMLButtonElement>('button')
      .forEach((boton) => {
        boton.disabled = ocupado || !editor.hidden;
      });
  }

  function establecerOcupado(valor: boolean): void {
    ocupado = valor;
    actualizarControles();
  }

  function cerrarEditor(): void {
    editor.replaceChildren();
    editor.hidden = true;
    actualizarControles();
  }

  function actualizarIndicadores(): void {
    const publicadas = lecturas.filter(
      (lectura) => lectura.publicada,
    ).length;

    const valores = {
      '[data-gl-total]': lecturas.length,
      '[data-gl-publicadas]': publicadas,
      '[data-gl-borradores]': lecturas.length - publicadas,
    };

    Object.entries(valores).forEach(
      ([selector, valor]) => {
        const elemento =
          contenedor.querySelector<HTMLElement>(selector);

        if (elemento) {
          elemento.textContent = String(valor);
        }
      },
    );
  }

  function crearTarjeta(
    lectura: LecturaAdministrador,
  ): HTMLElement {
    const tarjeta = crearElemento('article', 'gl-tarjeta');

    const cabecera = crearElemento(
      'div',
      'gl-tarjeta-cabecera',
    );

    const icono = crearElemento(
      'div',
      'gl-icono-lectura',
      '📖',
    );

    icono.setAttribute('aria-hidden', 'true');

    const informacion = crearElemento(
      'div',
      'gl-informacion',
    );

    informacion.append(
      crearElemento('h4', 'gl-titulo', lectura.titulo),
      crearElemento(
        'p',
        'gl-metadatos',
        `${lectura.grado}.º grado · Nivel ${lectura.nivel}`,
      ),
    );

    const estado = crearElemento(
      'span',
      lectura.publicada
        ? 'gl-estado gl-publicada'
        : 'gl-estado gl-borrador',
      lectura.publicada ? 'Publicada' : 'Borrador',
    );

    cabecera.append(icono, informacion, estado);

    const descripcion = crearElemento(
      'p',
      'gl-descripcion',
      lectura.descripcion,
    );

    const acciones = crearElemento('div', 'gl-acciones');

    acciones.append(
      crearBoton(
        lectura.publicada ? 'Ver detalles' : 'Ver / Editar',
        'gl-boton gl-secundario',
        () => {
          void abrirDetalle(lectura.id);
        },
      ),

      crearBoton(
        lectura.publicada
          ? 'Retirar publicacion'
          : 'Publicar',
        lectura.publicada
          ? 'gl-boton gl-advertencia'
          : 'gl-boton gl-primario',
        () => {
          void cambiarEstado(lectura);
        },
      ),
    );

    tarjeta.append(cabecera, descripcion, acciones);

    return tarjeta;
  }

  function renderizarListado(): void {
    listado.replaceChildren();

    const texto = buscar.value.trim().toLowerCase();
    const grado = filtroGrado.value;
    const estado = filtroEstado.value;

    const filtradas = lecturas.filter((lectura) => {
      const coincideTexto =
        lectura.titulo.toLowerCase().includes(texto) ||
        lectura.descripcion.toLowerCase().includes(texto);

      const coincideGrado =
        !grado || lectura.grado === Number(grado);

      const coincideEstado =
        !estado ||
        (estado === 'publicada' && lectura.publicada) ||
        (estado === 'borrador' && !lectura.publicada);

      return (
        coincideTexto &&
        coincideGrado &&
        coincideEstado
      );
    });

    if (filtradas.length === 0) {
      listado.append(
        crearElemento(
          'p',
          'gl-vacio',
          'No se encontraron lecturas.',
        ),
      );

      return;
    }

    filtradas.forEach((lectura) => {
      listado.append(crearTarjeta(lectura));
    });

    actualizarControles();
  }

  async function cargarLecturas(): Promise<void> {
    establecerOcupado(true);

    listado.replaceChildren(
      crearElemento(
        'p',
        'gl-vacio',
        'Cargando biblioteca...',
      ),
    );

    try {
      lecturas = await obtenerLecturasAdministrador();

      actualizarIndicadores();
      renderizarListado();
    } catch (error) {
      mostrarMensaje(obtenerMensajeError(error), 'error');

      listado.replaceChildren(
        crearBoton(
          'Reintentar',
          'gl-boton gl-secundario',
          () => {
            limpiarMensaje();
            void cargarLecturas();
          },
        ),
      );
    } finally {
      establecerOcupado(false);
    }
  }

  async function cambiarEstado(
    lectura: LecturaAdministrador,
  ): Promise<void> {
    if (ocupado || !editor.hidden) {
      return;
    }

    const publicar = !lectura.publicada;

    const confirmacion = publicar
      ? `¿Publicar "${lectura.titulo}" para los estudiantes de su grado?`
      : `¿Retirar "${lectura.titulo}"? Se conservara el historial academico.`;

    if (!window.confirm(confirmacion)) {
      return;
    }

    limpiarMensaje();
    establecerOcupado(true);

    try {
      await cambiarPublicacionLectura(
        lectura.id,
        publicar,
      );

      mostrarMensaje(
        publicar
          ? 'Lectura publicada correctamente.'
          : 'Publicacion retirada correctamente.',
        'exito',
      );

      alActualizar();

      await cargarLecturas();
    } catch (error) {
      mostrarMensaje(obtenerMensajeError(error), 'error');
    } finally {
      establecerOcupado(false);
    }
  }

  async function abrirDetalle(id: string): Promise<void> {
    if (ocupado || !editor.hidden) {
      return;
    }

    limpiarMensaje();
    establecerOcupado(true);

    try {
      const detalle =
        await obtenerDetalleLecturaAdministrador(id);

      mostrarEditor(detalle);
    } catch (error) {
      mostrarMensaje(obtenerMensajeError(error), 'error');
    } finally {
      establecerOcupado(false);
    }
  }

  function mostrarEditor(
    detalle?: DetalleLecturaAdministrador,
  ): void {
    editor.replaceChildren();
    editor.hidden = false;

    const lectura = detalle?.lectura;
    const editable = detalle?.editable ?? true;

    const preguntas: PreguntaFormulario[] = detalle
      ? detalle.preguntas.map((pregunta) => ({
          enunciado: pregunta.enunciado,
          opciones: [...pregunta.opciones],
          correcta: pregunta.opciones.indexOf(
            pregunta.respuesta_correcta,
          ),
          explicacion: pregunta.explicacion,
        }))
      : [crearPreguntaVacia()];

    const formulario = crearElemento(
      'form',
      'gl-editor',
    );

    const cabecera = crearElemento(
      'div',
      'gl-editor-cabecera',
    );

    cabecera.append(
      crearElemento(
        'h3',
        'gl-editor-titulo',
        !detalle
          ? 'Nueva lectura'
          : editable
            ? 'Editar lectura'
            : 'Detalle de lectura',
      ),

      crearBoton(
        'Cerrar',
        'gl-boton gl-secundario',
        () => {
          if (ocupado) {
            return;
          }

          if (
            editable &&
            !window.confirm('¿Descartar los cambios sin guardar?')
          ) {
            return;
          }

          cerrarEditor();
        },
      ),
    );

    formulario.append(cabecera);

    if (detalle) {
      formulario.append(
        crearElemento(
          'p',
          'gl-nota',
          `Intentos registrados: ${detalle.total_intentos}.`,
        ),
      );
    }

    if (!editable) {
      formulario.append(
        crearElemento(
          'p',
          'gl-nota gl-nota-advertencia',
          detalle && detalle.total_intentos > 0
            ? 'Esta lectura tiene historial academico y no puede modificarse.'
            : 'Retira la publicacion antes de editar esta lectura.',
        ),
      );
    }

    const informacion = crearElemento(
      'fieldset',
      'gl-seccion-formulario',
    );

    informacion.disabled = !editable;

    informacion.append(
      crearElemento(
        'legend',
        'gl-leyenda',
        '01 · Informacion de la lectura',
      ),
    );

    const titulo = crearEntrada(
      lectura?.titulo ?? '',
      'Ej. La aventura de Lumi',
    );

    titulo.maxLength = 150;

    const descripcion = crearAreaTexto(
      lectura?.descripcion ?? '',
      'Escribe una descripcion breve...',
      3,
    );

    const contenido = crearAreaTexto(
      lectura?.contenido ?? '',
      'Escribe la historia completa...',
      8,
    );

    const grado = crearElemento('select', 'gl-input');

    for (let numero = 1; numero <= 9; numero++) {
      const opcion = document.createElement('option');

      opcion.value = String(numero);
      opcion.textContent = `${numero}.º grado`;

      grado.append(opcion);
    }

    grado.value = String(lectura?.grado ?? 3);

    const nivel = crearElemento('input', 'gl-input');

    nivel.type = 'number';
    nivel.min = '1';
    nivel.max = '32767';
    nivel.step = '1';
    nivel.required = true;
    nivel.value = String(lectura?.nivel ?? 1);

    const fila = crearElemento('div', 'gl-fila-campos');

    fila.append(
      crearCampo('Grado', grado),
      crearCampo('Nivel', nivel),
    );

    informacion.append(
      crearCampo('Titulo de la historia', titulo),
      fila,
      crearCampo('Descripcion', descripcion),
      crearCampo('Contenido de la historia', contenido),
    );

    const notaImagen = crearElemento(
      'p',
      'gl-nota',
      'Las nuevas lecturas utilizan la imagen predeterminada de Lumi.',
    );

    informacion.append(notaImagen);

    formulario.append(informacion);

    const seccionPreguntas = crearElemento(
      'fieldset',
      'gl-seccion-formulario',
    );

    seccionPreguntas.disabled = !editable;

    seccionPreguntas.append(
      crearElemento(
        'legend',
        'gl-leyenda',
        '02 · Preguntas de comprension',
      ),
    );

    const listaPreguntas = crearElemento(
      'div',
      'gl-preguntas',
    );

    const botonAgregar = crearBoton(
      '+ Agregar pregunta',
      'gl-boton gl-secundario gl-ancho-completo',
      () => {
        if (
          ocupado ||
          !editable ||
          preguntas.length >= MAXIMO_PREGUNTAS
        ) {
          return;
        }

        preguntas.push(crearPreguntaVacia());
        renderizarPreguntas();
      },
    );

    function renderizarPreguntas(): void {
      listaPreguntas.replaceChildren();

      preguntas.forEach((pregunta, indice) => {
        const tarjeta = crearElemento(
          'div',
          'gl-pregunta',
        );

        const encabezado = crearElemento(
          'div',
          'gl-pregunta-cabecera',
        );

        encabezado.append(
          crearElemento(
            'h4',
            'gl-pregunta-titulo',
            `Pregunta ${indice + 1}`,
          ),
        );

        if (editable) {
          const eliminar = crearBoton(
            'Eliminar pregunta',
            'gl-boton gl-peligro',
            () => {
              if (ocupado || preguntas.length <= 1) {
                return;
              }

              if (!window.confirm('¿Eliminar esta pregunta?')) {
                return;
              }

              preguntas.splice(indice, 1);
              renderizarPreguntas();
            },
          );

          eliminar.disabled = preguntas.length <= 1;
          encabezado.append(eliminar);
        }

        const enunciado = crearEntrada(
          pregunta.enunciado,
          'Escribe la pregunta...',
        );

        enunciado.addEventListener('input', () => {
          pregunta.enunciado = enunciado.value;
        });

        tarjeta.append(
          encabezado,
          crearCampo('Enunciado', enunciado),
          crearElemento(
            'p',
            'gl-nota',
            'Marca el circulo de la respuesta correcta.',
          ),
        );

        const opciones = crearElemento(
          'div',
          'gl-opciones',
        );

        pregunta.opciones.forEach((valor, posicion) => {
          const filaOpcion = crearElemento(
            'div',
            'gl-opcion',
          );

          if (pregunta.correcta === posicion) {
            filaOpcion.classList.add('gl-opcion-correcta');
          }

          const radio = document.createElement('input');

          radio.type = 'radio';
          radio.name = `gl-correcta-${indice}`;
          radio.checked = pregunta.correcta === posicion;

          radio.setAttribute(
            'aria-label',
            `Marcar opcion ${posicion + 1} como correcta`,
          );

          radio.addEventListener('change', () => {
            pregunta.correcta = posicion;

            opciones
              .querySelectorAll('.gl-opcion')
              .forEach((elemento, numero) => {
                elemento.classList.toggle(
                  'gl-opcion-correcta',
                  numero === posicion,
                );
              });
          });

          const entrada = crearEntrada(
            valor,
            `Opcion ${posicion + 1}`,
          );

          entrada.setAttribute(
            'aria-label',
            `Opcion ${posicion + 1} de la pregunta ${indice + 1}`,
          );

          entrada.addEventListener('input', () => {
            pregunta.opciones[posicion] = entrada.value;
          });

          filaOpcion.append(radio, entrada);

          if (editable) {
            const eliminarOpcion = crearBoton(
              '×',
              'gl-boton gl-eliminar-opcion',
              () => {
                if (
                  ocupado ||
                  pregunta.opciones.length <= MINIMO_OPCIONES
                ) {
                  return;
                }

                pregunta.opciones.splice(posicion, 1);

                if (pregunta.correcta === posicion) {
                  pregunta.correcta = 0;
                } else if (pregunta.correcta > posicion) {
                  pregunta.correcta--;
                }

                renderizarPreguntas();
              },
            );

            eliminarOpcion.setAttribute(
              'aria-label',
              `Eliminar opcion ${posicion + 1}`,
            );

            eliminarOpcion.disabled =
              pregunta.opciones.length <= MINIMO_OPCIONES;

            filaOpcion.append(eliminarOpcion);
          }

          opciones.append(filaOpcion);
        });

        tarjeta.append(opciones);

        if (editable) {
          const agregarOpcion = crearBoton(
            '+ Agregar opcion',
            'gl-boton gl-secundario',
            () => {
              if (
                ocupado ||
                pregunta.opciones.length >= MAXIMO_OPCIONES
              ) {
                return;
              }

              pregunta.opciones.push('');
              renderizarPreguntas();
            },
          );

          agregarOpcion.disabled =
            pregunta.opciones.length >= MAXIMO_OPCIONES;

          tarjeta.append(agregarOpcion);
        }

        const explicacion = crearAreaTexto(
          pregunta.explicacion,
          'Explica por que la respuesta es correcta...',
          3,
        );

        explicacion.addEventListener('input', () => {
          pregunta.explicacion = explicacion.value;
        });

        tarjeta.append(
          crearCampo(
            'Explicacion de la respuesta',
            explicacion,
          ),
        );

        listaPreguntas.append(tarjeta);
      });

      botonAgregar.disabled =
        preguntas.length >= MAXIMO_PREGUNTAS;
    }

    seccionPreguntas.append(listaPreguntas);

    if (editable) {
      seccionPreguntas.append(botonAgregar);
    }

    formulario.append(seccionPreguntas);

    renderizarPreguntas();

    const acciones = crearElemento(
      'div',
      'gl-editor-acciones',
    );

    const errorFormulario = crearElemento(
      'p',
      'gl-mensaje gl-mensaje-error',
    );

    errorFormulario.hidden = true;
    errorFormulario.setAttribute('role', 'alert');

    formulario.append(errorFormulario);

    if (editable) {
      const guardar = crearElemento(
        'button',
        'gl-boton gl-primario',
        detalle ? 'Guardar cambios' : 'Guardar borrador',
      );

      guardar.type = 'submit';

      acciones.append(guardar);

      formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        if (ocupado) {
          return;
        }

        errorFormulario.hidden = true;

        const datos: DatosLecturaAdministrador = {
          titulo: titulo.value,
          descripcion: descripcion.value,
          contenido: contenido.value,
          imagen_url: detalle
            ? lectura?.imagen_url ?? null
            : IMAGEN_PREDETERMINADA,
          grado: Number(grado.value),
          nivel: Number(nivel.value),
        };

        const datosPreguntas: DatosPreguntaAdministrador[] =
          preguntas.map((pregunta) => ({
            enunciado: pregunta.enunciado,
            opciones: [...pregunta.opciones],
            respuesta_correcta:
              pregunta.opciones[pregunta.correcta] ?? '',
            explicacion: pregunta.explicacion,
          }));

        establecerOcupado(true);

        informacion.disabled = true;
        seccionPreguntas.disabled = true;
        guardar.disabled = true;

        try {
          if (detalle) {
            await editarLecturaAdministrador(
              detalle.lectura.id,
              datos,
              datosPreguntas,
            );
          } else {
            await crearLecturaAdministrador(
              datos,
              datosPreguntas,
            );
          }

          cerrarEditor();

          mostrarMensaje(
            detalle
              ? 'Lectura actualizada correctamente.'
              : 'Borrador creado correctamente.',
            'exito',
          );

          alActualizar();

          await cargarLecturas();
        } catch (error) {
          errorFormulario.textContent =
            obtenerMensajeError(error);

          errorFormulario.hidden = false;
        } finally {
          informacion.disabled = false;
          seccionPreguntas.disabled = false;
          guardar.disabled = false;

          establecerOcupado(false);
        }
      });
    } else {
      acciones.append(
        crearBoton(
          'Volver a la biblioteca',
          'gl-boton gl-secundario',
          cerrarEditor,
        ),
      );
    }

    formulario.append(acciones);
    editor.append(formulario);

    actualizarControles();

    editor.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });

    if (editable) {
      titulo.focus({ preventScroll: true });
    }
  }

  botonNueva.addEventListener('click', () => {
    if (ocupado || !editor.hidden) {
      return;
    }

    limpiarMensaje();
    mostrarEditor();
  });

  buscar.addEventListener('input', renderizarListado);

  filtroGrado.addEventListener(
    'change',
    renderizarListado,
  );

  filtroEstado.addEventListener(
    'change',
    renderizarListado,
  );

  void cargarLecturas();
}
