
// @vitest-environment jsdom

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import type {
  EstudianteDocente
} from '../docentes/estudianteDocente';

import type {
  SeccionDocente
} from '../docentes/seccionDocente';

const mocks = vi.hoisted(() => ({
  obtenerIntentosDocente: vi.fn()
}));

vi.mock('../docentes/servicioDocente', () => ({
  obtenerIntentosDocente: mocks.obtenerIntentosDocente
}));

import {
  cargarSeguimientoDocente
} from './seguimientoDocenteVista';

const ESTUDIANTES: EstudianteDocente[] = [
  {
    id: 'estudiante-1',
    nombres: 'Laura',
    apellidos: 'Martinez',
    seccion_id: 1,
    activo: true
  },
  {
    id: 'estudiante-2',
    nombres: 'Carlos',
    apellidos: 'Lopez',
    seccion_id: 1,
    activo: true
  },
  {
    id: 'estudiante-3',
    nombres: 'Maria',
    apellidos: 'Garcia',
    seccion_id: 2,
    activo: false
  }
];

const SECCIONES: SeccionDocente[] = [
  {
    id: 1,
    grado: 3,
    seccion: 'A',
    anio_lectivo: 2026,
    activa: true
  },
  {
    id: 2,
    grado: 3,
    seccion: 'B',
    anio_lectivo: 2026,
    activa: true
  }
];


const INTENTOS = [
  {
    estudiante_id: 'estudiante-1',
    lectura_id: 'lectura-1',
    porcentaje: 80,
    estrellas: 3
  },
  {
    estudiante_id: 'estudiante-2',
    lectura_id: 'lectura-2',
    porcentaje: 60,
    estrellas: 2
  }
];

function montarVista() {
  const contenedor = document.createElement('div');

  contenedor.innerHTML = `
    <strong id="docente-progreso-general"></strong>
    <div id="docente-lista-progreso"></div>
  `;

  return contenedor;
}

async function esperarCarga(
  contenedor: HTMLElement
): Promise<void> {
  await vi.waitFor(() => {
    expect(
      contenedor.querySelector('[data-progreso-total]')?.textContent
    ).not.toBe('');
  });
}

beforeEach(() => {
  vi.resetAllMocks();

  mocks.obtenerIntentosDocente.mockResolvedValue(
    INTENTOS
  );
});

describe('Seguimiento docente: interfaz', () => {

  it('carga y muestra el seguimiento de los estudiantes', async () => {
    const contenedor = montarVista();

    await cargarSeguimientoDocente(
      contenedor,
      ESTUDIANTES,
      SECCIONES
    );

    await esperarCarga(contenedor);

    expect(contenedor.textContent).toContain(
      'Laura Martinez'
    );

    expect(contenedor.textContent).toContain(
      'Carlos Lopez'
    );

    expect(mocks.obtenerIntentosDocente).toHaveBeenCalledOnce();
  });

  it('calcula correctamente el indicador general de comprensión', async () => {
    const contenedor = montarVista();

    await cargarSeguimientoDocente(
      contenedor,
      ESTUDIANTES,
      SECCIONES
    );

    expect(
      contenedor.querySelector(
        '#docente-progreso-general'
      )?.textContent
    ).toBe('70%');
  });

  it('actualiza correctamente los indicadores de seguimiento', async () => {
    const contenedor = montarVista();

    await cargarSeguimientoDocente(
      contenedor,
      ESTUDIANTES,
      SECCIONES
    );

    await esperarCarga(contenedor);

    expect(
      contenedor.querySelector(
        '[data-progreso-total]'
      )?.textContent
    ).toBe('2');

    expect(
      contenedor.querySelector(
        '[data-progreso-participacion]'
      )?.textContent
    ).toBe('100%');

    expect(
      contenedor.querySelector(
        '[data-progreso-comprension]'
      )?.textContent
    ).toBe('70%');
  });

  it('muestra las secciones disponibles en el filtro', async () => {
    const contenedor = montarVista();

    await cargarSeguimientoDocente(
      contenedor,
      ESTUDIANTES,
      SECCIONES
    );

    const opciones = Array.from(
      contenedor.querySelectorAll(
        '#docente-filtro-seccion option'
      )
    );

    expect(opciones).toHaveLength(3);

    expect(opciones[1].textContent).toContain(
      'Sección A'
    );

    expect(opciones[2].textContent).toContain(
      'Sección B'
    );
  });

  it('filtra correctamente los estudiantes por sección', async () => {
    const contenedor = montarVista();

    await cargarSeguimientoDocente(
      contenedor,
      ESTUDIANTES,
      SECCIONES
    );

    const filtro =
      contenedor.querySelector<HTMLSelectElement>(
        '#docente-filtro-seccion'
      )!;

    filtro.value = '1';

    filtro.dispatchEvent(new Event('change'));

    expect(
      contenedor.querySelectorAll(
        '[data-progreso-filas] tr'
      )
    ).toHaveLength(2);

    expect(
      contenedor.querySelector(
        '[data-progreso-total]'
      )?.textContent
    ).toBe('2');
  });

  
it('muestra un mensaje cuando no hay estudiantes en una sección', async () => {
  const contenedor = montarVista();

  const seccionesSinEstudiantes = [
    ...SECCIONES,
    {
      id: 3,
      grado: 3,
      seccion: 'C',
      anio_lectivo: 2026,
      activa: true
    }
  ];

  await cargarSeguimientoDocente(
    contenedor,
    ESTUDIANTES,
    seccionesSinEstudiantes
  );

  const filtro =
    contenedor.querySelector<HTMLSelectElement>(
      '#docente-filtro-seccion'
    )!;

  filtro.value = '3';
  filtro.dispatchEvent(new Event('change'));

  expect(contenedor.textContent).toContain(
    'No hay estudiantes en esta sección.'
  );
});


  it('identifica las cuentas inactivas', async () => {
    const contenedor = montarVista();

    await cargarSeguimientoDocente(
      contenedor,
      ESTUDIANTES,
      SECCIONES
    );

    expect(contenedor.textContent).toContain(
      'Cuenta inactiva'
    );
  });

  it('muestra estudiantes sin intentos registrados', async () => {
    mocks.obtenerIntentosDocente.mockResolvedValue([]);

    const contenedor = montarVista();

    await cargarSeguimientoDocente(
      contenedor,
      ESTUDIANTES,
      SECCIONES
    );

    expect(contenedor.textContent).toContain(
      'Sin intentos'
    );

    expect(
      contenedor.querySelector(
        '#docente-progreso-general'
      )?.textContent
    ).toBe('—');
  });

  it('muestra una sección no disponible cuando no encuentra coincidencia', async () => {
    const estudiantesSinSeccion = [
      {
        ...ESTUDIANTES[0],
        seccion_id: 99
      }
    ];

    const contenedor = montarVista();

    await cargarSeguimientoDocente(
      contenedor,
      estudiantesSinSeccion,
      SECCIONES
    );

    expect(contenedor.textContent).toContain('—');
  });

  it('no consulta intentos cuando no hay estudiantes', async () => {
    const contenedor = montarVista();

    await cargarSeguimientoDocente(
      contenedor,
      [],
      SECCIONES
    );

    expect(
      mocks.obtenerIntentosDocente
    ).not.toHaveBeenCalled();

    expect(
      contenedor.querySelector(
        '#docente-progreso-general'
      )?.textContent
    ).toBe('—');
  });

  it('muestra un error y permite reintentar cuando falla la carga', async () => {
    mocks.obtenerIntentosDocente
      .mockRejectedValueOnce(
        new Error('Error de conexión')
      )
      .mockResolvedValueOnce(INTENTOS);

    const contenedor = montarVista();

    await cargarSeguimientoDocente(
      contenedor,
      ESTUDIANTES,
      SECCIONES
    );

    expect(contenedor.textContent).toContain(
      'No pudimos cargar el progreso lector.'
    );

    const boton =
      contenedor.querySelector<HTMLButtonElement>(
        '.docente-reintentar'
      )!;

    expect(boton).not.toBeNull();

    boton.click();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelector(
          '[data-progreso-total]'
        )
      ).not.toBeNull();
    });

    expect(
      mocks.obtenerIntentosDocente
    ).toHaveBeenCalledTimes(2);
  });

  it('no realiza cambios cuando faltan los contenedores necesarios', async () => {
    const contenedor = document.createElement('div');

    await cargarSeguimientoDocente(
      contenedor,
      ESTUDIANTES,
      SECCIONES
    );

    expect(
      mocks.obtenerIntentosDocente
    ).not.toHaveBeenCalled();

    expect(contenedor.innerHTML).toBe('');
  });

});
