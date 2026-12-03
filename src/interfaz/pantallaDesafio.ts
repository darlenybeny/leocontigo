
import type {
  Lectura,
  LecturaPublica,
  PreguntaPublica
} from '../lecturas/tipos';

import { esRespuestaCorrecta } from '../evaluacion/esRespuestaCorrecta';
import './pantallaDesafio.css';

type Respuestas = Record<string, string>;

interface Retroalimentacion {
  readonly correcta: boolean;
  readonly explicacion: string;
}

type EvaluadorPregunta = (
  preguntaId: string,
  respuesta: string
) => Retroalimentacion;

export function mostrarPantallaDesafio(
  contenedor: HTMLElement,
  lectura: Lectura,
  alFinalizar: (respuestas: Respuestas) => void,
  alVolverLectura: () => void
): void {
  mostrarDesafio(
    contenedor,
    lectura,
    alFinalizar,
    alVolverLectura,
    (preguntaId, respuesta) => {
      const pregunta = lectura.preguntas.find(
        (elemento) => elemento.id === preguntaId
      );

      if (!pregunta) {
        throw new Error('No se encontró la pregunta.');
      }

      return {
        correcta: esRespuestaCorrecta(
          respuesta,
          pregunta.respuestaCorrecta
        ),
        explicacion: pregunta.explicacion
      };
    }
  );
}

export function mostrarDesafioEstudiante(
  contenedor: HTMLElement,
  lectura: LecturaPublica,
  alFinalizar: (respuestas: Respuestas) => void,
  alVolverLectura: () => void
): void {
  mostrarDesafio(
    contenedor,
    lectura,
    alFinalizar,
    alVolverLectura
  );
}

function mostrarDesafio(
  contenedor: HTMLElement,
  lectura: LecturaPublica,
  alFinalizar: (respuestas: Respuestas) => void,
  alVolverLectura: () => void,
  evaluarPregunta?: EvaluadorPregunta
): void {
  let indiceActual = 0;
  const respuestas: Respuestas = {};

  if (lectura.preguntas.length === 0) {
    contenedor.innerHTML = `
      <main class="pantalla-desafio">
        <section class="desafio-contenedor">
          <article class="desafio-tarjeta">
            <h1>¡Pronto tendrás un nuevo desafío!</h1>
            <p>Esta aventura todavía no tiene preguntas.</p>

            <button
              class="desafio-siguiente"
              id="volver-lectura"
              type="button"
            >
              Volver a la lectura
            </button>
          </article>
        </section>
      </main>
    `;

    contenedor
      .querySelector('#volver-lectura')
      ?.addEventListener('click', alVolverLectura);

    return;
  }

  function mostrarPreguntaActual(): void {
    const pregunta = lectura.preguntas[indiceActual];

    if (!pregunta) {
      alFinalizar({ ...respuestas });
      return;
    }

    renderizarEstructura(
      contenedor,
      indiceActual,
      lectura.preguntas.length
    );

    const titulo = contenedor.querySelector('#pregunta-titulo');

    if (titulo) {
      titulo.textContent = pregunta.enunciado;
    }

    mostrarOpciones(
      contenedor,
      pregunta,
      (respuesta, boton) => {
        respuestas[pregunta.id] = respuesta;

        if (evaluarPregunta) {
          const resultado = evaluarPregunta(
            pregunta.id,
            respuesta
          );

          boton.classList.add(
            resultado.correcta
              ? 'opcion-correcta'
              : 'opcion-incorrecta'
          );

          mostrarRetroalimentacion(
            contenedor,
            resultado
          );
        } else {
          boton.classList.add('opcion-seleccionada');

          mostrarConfirmacionRespuesta(contenedor);
        }
      }
    );

    contenedor
      .querySelector('#volver-lectura')
      ?.addEventListener('click', alVolverLectura);

    const botonSiguiente =
      contenedor.querySelector<HTMLButtonElement>(
        '#siguiente-pregunta'
      );

    if (botonSiguiente) {
      const esUltimaPregunta =
        indiceActual === lectura.preguntas.length - 1;

      botonSiguiente.textContent = esUltimaPregunta
        ? '¡Ver mis resultados! →'
        : 'Siguiente pregunta →';

      botonSiguiente.addEventListener('click', () => {
        botonSiguiente.disabled = true;
        indiceActual++;
        mostrarPreguntaActual();
      });
    }
  }

  mostrarPreguntaActual();
}

function renderizarEstructura(
  contenedor: HTMLElement,
  indiceActual: number,
  totalPreguntas: number
): void {
  const numeroPregunta = indiceActual + 1;
  const progreso = (numeroPregunta / totalPreguntas) * 100;

  contenedor.innerHTML = `
    <main class="pantalla-desafio">

      <header class="desafio-navegacion">
        <span class="desafio-marca">
          ✦ Leo<span>Contigo</span>
        </span>

        <button
          class="desafio-volver"
          id="volver-lectura"
          type="button"
        >
          ← Volver a la lectura
        </button>
      </header>

      <section class="desafio-contenedor">

        <span class="desafio-etiqueta">
          ✦ Desafío de comprensión
        </span>

        <div class="desafio-progreso">
          <div class="desafio-progreso-texto">
            <span>
              Pregunta ${numeroPregunta} de ${totalPreguntas}
            </span>
            <span>${Math.round(progreso)}%</span>
          </div>

          <progress
            class="desafio-barra"
            value="${numeroPregunta}"
            max="${totalPreguntas}"
            aria-label="Avance del desafío"
          ></progress>
        </div>

        <article class="desafio-tarjeta">

          <img
            class="desafio-mascota"
            src="/images/mascota-saludo.png"
            alt="Lumi animándote a responder"
          />

          <h1 id="pregunta-titulo"></h1>

          <p class="desafio-instruccion">
            Seleccioná la respuesta correcta.
          </p>

          <div
            class="desafio-opciones"
            id="pregunta-opciones"
          ></div>

          <div
            id="retroalimentacion"
            class="desafio-retroalimentacion"
            role="status"
            aria-live="polite"
            hidden
          ></div>

          <button
            class="desafio-siguiente"
            id="siguiente-pregunta"
            type="button"
            disabled
          >
            Siguiente pregunta →
          </button>

        </article>

      </section>

    </main>
  `;
}

function mostrarOpciones(
  contenedor: HTMLElement,
  pregunta: PreguntaPublica,
  alSeleccionar: (
    respuesta: string,
    boton: HTMLButtonElement
  ) => void
): void {
  const opciones =
    contenedor.querySelector('#pregunta-opciones');

  if (!opciones) {
    return;
  }

  pregunta.opciones.forEach((opcion, indice) => {
    const boton = document.createElement('button');
    const letra = document.createElement('span');
    const texto = document.createElement('span');

    boton.type = 'button';
    boton.className = 'desafio-opcion';

    letra.className = 'desafio-letra';
    letra.textContent = String.fromCharCode(65 + indice);

    texto.textContent = opcion;

    boton.append(letra, texto);

    boton.addEventListener('click', () => {
      if (boton.disabled) {
        return;
      }

      bloquearOpciones(contenedor);
      alSeleccionar(opcion, boton);
    });

    opciones.appendChild(boton);
  });
}

function bloquearOpciones(
  contenedor: HTMLElement
): void {
  contenedor
    .querySelectorAll<HTMLButtonElement>('.desafio-opcion')
    .forEach((boton) => {
      boton.disabled = true;
    });
}

function habilitarSiguiente(
  contenedor: HTMLElement
): void {
  const boton =
    contenedor.querySelector<HTMLButtonElement>(
      '#siguiente-pregunta'
    );

  if (boton) {
    boton.disabled = false;
  }
}

function mostrarRetroalimentacion(
  contenedor: HTMLElement,
  resultado: Retroalimentacion
): void {
  const retroalimentacion =
    contenedor.querySelector<HTMLElement>(
      '#retroalimentacion'
    );

  if (retroalimentacion) {
    const titulo = document.createElement('h2');
    const explicacion = document.createElement('p');

    titulo.textContent = resultado.correcta
      ? '🌟 ¡Excelente trabajo!'
      : '💜 ¡Buen intento! Sigamos aprendiendo.';

    explicacion.textContent = resultado.explicacion;

    retroalimentacion.classList.add(
      resultado.correcta
        ? 'retroalimentacion-correcta'
        : 'retroalimentacion-incorrecta'
    );

    retroalimentacion.replaceChildren(
      titulo,
      explicacion
    );

    retroalimentacion.hidden = false;
  }

  habilitarSiguiente(contenedor);
}

function mostrarConfirmacionRespuesta(
  contenedor: HTMLElement
): void {
  const retroalimentacion =
    contenedor.querySelector<HTMLElement>(
      '#retroalimentacion'
    );

  if (retroalimentacion) {
    const titulo = document.createElement('h2');
    const mensaje = document.createElement('p');

    titulo.textContent = '💜 ¡Respuesta seleccionada!';

    mensaje.textContent =
      '¡Sigue adelante! Al finalizar conocerás tus resultados.';

    retroalimentacion.classList.add(
      'retroalimentacion-neutral'
    );

    retroalimentacion.replaceChildren(
      titulo,
      mensaje
    );

    retroalimentacion.hidden = false;
  }

  habilitarSiguiente(contenedor);
}
