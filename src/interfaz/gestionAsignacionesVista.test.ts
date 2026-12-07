
// @vitest-environment jsdom

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type {
  AsignacionDocente,
} from '../administracion/asignacionDocente';

import type {
  DocenteAdministrador,
} from '../administracion/docenteAdministrador';

import type {
  SeccionAdministrador,
} from '../administracion/seccionAdministrador';

const mocks = vi.hoisted(() => ({
  obtenerAsignacionesAdministrador: vi.fn(),
  crearAsignacion: vi.fn(),
  retirarAsignacion: vi.fn(),
  obtenerDocentesAdministrador: vi.fn(),
  obtenerSeccionesAdministrador: vi.fn(),
}));

vi.mock('../administracion/servicioAsignaciones', () => ({
  obtenerAsignacionesAdministrador:
    mocks.obtenerAsignacionesAdministrador,
  crearAsignacion: mocks.crearAsignacion,
  retirarAsignacion: mocks.retirarAsignacion,
}));

vi.mock('../administracion/servicioDocentes', () => ({
  obtenerDocentesAdministrador:
    mocks.obtenerDocentesAdministrador,
}));

vi.mock('../administracion/servicioSecciones', () => ({
  obtenerSeccionesAdministrador:
    mocks.obtenerSeccionesAdministrador,
}));

import {
  mostrarGestionAsignaciones,
} from './gestionAsignacionesVista';

const DOCENTES: DocenteAdministrador[] = [
  {
    id: 'docente-1',
    nombres: 'Ana',
    apellidos: 'Martinez',
    activo: true,
  },
  {
    id: 'docente-2',
    nombres: 'Carlos',
    apellidos: 'Lopez',
    activo: true,
  },
  {
    id: 'docente-3',
    nombres: 'Maria',
    apellidos: 'Garcia',
    activo: false,
  },
];

const SECCIONES: SeccionAdministrador[] = [
  {
    id: 4,
    grado: 3,
    seccion: 'A',
    anio_lectivo: 2026,
    activa: true,
  },
  {
    id: 5,
    grado: 3,
    seccion: 'B',
    anio_lectivo: 2026,
    activa: false,
  },
];

const ASIGNACIONES: AsignacionDocente[] = [
  {
    docente_id: 'docente-1',
    seccion_id: 4,
    asignado_en: '2026-12-05T23:00:00Z',
  },
  {
    docente_id: 'docente-2',
    seccion_id: 5,
    asignado_en: '2026-12-06T23:00:00Z',
  },
];

function montarVista() {
  const contenedor = document.createElement('div');

  document.body.append(contenedor);

  const actualizar = mostrarGestionAsignaciones(contenedor);

  return {
    contenedor,
    actualizar,
  };
}

async function esperarCarga(
  contenedor: HTMLElement,
): Promise<void> {
  await vi.waitFor(() => {
    expect(
      contenedor.querySelector('#ga-total')?.textContent,
    ).toBe('2');
  });
}

function enviarFormulario(contenedor: HTMLElement): void {
  const formulario =
    contenedor.querySelector<HTMLFormElement>(
      '#ga-formulario',
    )!;

  formulario.dispatchEvent(
    new Event('submit', {
      bubbles: true,
      cancelable: true,
    }),
  );
}

function seleccionarAsignacion(
  contenedor: HTMLElement,
  docenteId: string,
  seccionId: string,
): void {
  const docente =
    contenedor.querySelector<HTMLSelectElement>(
      '[name="docente"]',
    )!;

  const seccion =
    contenedor.querySelector<HTMLSelectElement>(
      '[name="seccion"]',
    )!;

  docente.value = docenteId;
  seccion.value = seccionId;
}

beforeEach(() => {
  vi.resetAllMocks();

  document.body.innerHTML = '';

  mocks.obtenerDocentesAdministrador.mockResolvedValue(
    DOCENTES,
  );

  mocks.obtenerSeccionesAdministrador.mockResolvedValue(
    SECCIONES,
  );

  mocks.obtenerAsignacionesAdministrador.mockResolvedValue(
    ASIGNACIONES,
  );

  mocks.crearAsignacion.mockResolvedValue(undefined);

  mocks.retirarAsignacion.mockResolvedValue(undefined);
});

describe('Gestion de asignaciones: interfaz', () => {
  it('carga y muestra las asignaciones existentes', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    expect(
      contenedor.textContent,
    ).toContain('Ana Martinez');

    expect(
      contenedor.textContent,
    ).toContain('Carlos Lopez');

    expect(
      mocks.obtenerDocentesAdministrador,
    ).toHaveBeenCalledOnce();

    expect(
      mocks.obtenerSeccionesAdministrador,
    ).toHaveBeenCalledOnce();

    expect(
      mocks.obtenerAsignacionesAdministrador,
    ).toHaveBeenCalledOnce();
  });

  it('actualiza correctamente los indicadores', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    expect(
      contenedor.querySelector('#ga-total')?.textContent,
    ).toBe('2');

    expect(
      contenedor.querySelector('#ga-asignados')?.textContent,
    ).toBe('1');

    expect(
      contenedor.querySelector('#ga-pendientes')?.textContent,
    ).toBe('1');
  });

  it('muestra solamente docentes y secciones activos en los selectores', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    const docentes =
      contenedor.querySelector<HTMLSelectElement>(
        '[name="docente"]',
      )!;

    const secciones =
      contenedor.querySelector<HTMLSelectElement>(
        '[name="seccion"]',
      )!;

    expect(
      Array.from(docentes.options).map((opcion) => opcion.value),
    ).toEqual(['', 'docente-1', 'docente-2']);

    expect(
      Array.from(secciones.options).map((opcion) => opcion.value),
    ).toEqual(['', '4']);

    expect(docentes.disabled).toBe(false);
    expect(secciones.disabled).toBe(false);
  });

  it('identifica las asignaciones activas e inactivas', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    expect(
      contenedor.querySelectorAll('.ga-estado-activo'),
    ).toHaveLength(1);

    expect(
      contenedor.querySelectorAll('.ga-estado-inactivo'),
    ).toHaveLength(1);

    expect(
      contenedor.textContent,
    ).toContain('Asignación activa');

    expect(
      contenedor.textContent,
    ).toContain('Docente o sección inactivos');
  });

  it('muestra un mensaje cuando no existen asignaciones', async () => {
    mocks.obtenerAsignacionesAdministrador.mockResolvedValue(
      [],
    );

    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelector('.ga-vacio')?.textContent,
      ).toContain('Todavía no hay asignaciones registradas.');
    });

    expect(
      contenedor.querySelector('#ga-total')?.textContent,
    ).toBe('0');

    expect(
      contenedor.querySelector('#ga-asignados')?.textContent,
    ).toBe('0');

    expect(
      contenedor.querySelector('#ga-pendientes')?.textContent,
    ).toBe('2');
  });

  it('muestra un error y permite reintentar cuando falla la carga', async () => {
    mocks.obtenerDocentesAdministrador
      .mockRejectedValueOnce(new Error('Error de conexión'))
      .mockResolvedValue(DOCENTES);

    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(
        contenedor.textContent,
      ).toContain('No se pudieron cargar las asignaciones.');
    });

    const boton =
      contenedor.querySelector<HTMLButtonElement>(
        '#ga-reintentar',
      )!;

    expect(boton.hidden).toBe(false);

    boton.click();

    await esperarCarga(contenedor);

    expect(
      mocks.obtenerDocentesAdministrador,
    ).toHaveBeenCalledTimes(2);

    expect(boton.hidden).toBe(true);
  });

  it('crea una asignación válida y recarga los datos', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    seleccionarAsignacion(
      contenedor,
      'docente-2',
      '4',
    );

    enviarFormulario(contenedor);

    await vi.waitFor(() => {
      expect(mocks.crearAsignacion).toHaveBeenCalledWith({
        docente_id: 'docente-2',
        seccion_id: 4,
      });
    });

    await vi.waitFor(() => {
      expect(
        contenedor.textContent,
      ).toContain('Sección asignada correctamente.');
    });

    expect(
      mocks.obtenerAsignacionesAdministrador,
    ).toHaveBeenCalledTimes(2);
  });

  it('rechaza una asignación duplicada', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    seleccionarAsignacion(
      contenedor,
      'docente-1',
      '4',
    );

    enviarFormulario(contenedor);

    expect(
      contenedor.textContent,
    ).toContain(
      'El docente ya está asignado a esta sección.',
    );

    expect(
      mocks.crearAsignacion,
    ).not.toHaveBeenCalled();
  });

  it('rechaza docentes o secciones inactivos', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    seleccionarAsignacion(
      contenedor,
      'docente-3',
      '4',
    );

    enviarFormulario(contenedor);

    expect(
      contenedor.textContent,
    ).toContain(
      'Selecciona un docente y una sección activos.',
    );

    seleccionarAsignacion(
      contenedor,
      'docente-2',
      '5',
    );

    enviarFormulario(contenedor);

    expect(
      contenedor.textContent,
    ).toContain(
      'Selecciona un docente y una sección activos.',
    );

    expect(
      mocks.crearAsignacion,
    ).not.toHaveBeenCalled();
  });

  it('muestra un error cuando falla la creación de una asignación', async () => {
    mocks.crearAsignacion.mockRejectedValueOnce(
      new Error('No se pudo registrar la asignación.'),
    );

    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    seleccionarAsignacion(
      contenedor,
      'docente-2',
      '4',
    );

    enviarFormulario(contenedor);

    await vi.waitFor(() => {
      expect(
        contenedor.textContent,
      ).toContain('No se pudo registrar la asignación.');
    });

    expect(
      mocks.crearAsignacion,
    ).toHaveBeenCalledOnce();
  });

  it('permite cancelar el retiro de una asignación', async () => {
    const confirmacion = vi.spyOn(
      window,
      'confirm',
    ).mockReturnValue(false);

    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    const boton = Array.from(
      contenedor.querySelectorAll<HTMLButtonElement>('button'),
    ).find(
      (elemento) =>
        elemento.textContent === 'Retirar asignación',
    )!;

    boton.click();

    expect(confirmacion).toHaveBeenCalledOnce();

    expect(
      mocks.retirarAsignacion,
    ).not.toHaveBeenCalled();

    confirmacion.mockRestore();
  });

  it('retira una asignación después de confirmar', async () => {
    const confirmacion = vi.spyOn(
      window,
      'confirm',
    ).mockReturnValue(true);

    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    const boton = Array.from(
      contenedor.querySelectorAll<HTMLButtonElement>('button'),
    ).find(
      (elemento) =>
        elemento.textContent === 'Retirar asignación',
    )!;

    boton.click();

    await vi.waitFor(() => {
      expect(
        mocks.retirarAsignacion,
      ).toHaveBeenCalledWith('docente-1', 4);
    });

    await vi.waitFor(() => {
      expect(
        contenedor.textContent,
      ).toContain('Asignación retirada correctamente.');
    });

    confirmacion.mockRestore();
  });

  it('muestra un error cuando falla el retiro', async () => {
    mocks.retirarAsignacion.mockRejectedValueOnce(
      new Error('No se pudo retirar la asignación.'),
    );

    const confirmacion = vi.spyOn(
      window,
      'confirm',
    ).mockReturnValue(true);

    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    const boton = Array.from(
      contenedor.querySelectorAll<HTMLButtonElement>('button'),
    ).find(
      (elemento) =>
        elemento.textContent === 'Retirar asignación',
    )!;

    boton.click();

    await vi.waitFor(() => {
      expect(
        contenedor.textContent,
      ).toContain('No se pudo retirar la asignación.');
    });

    expect(
      mocks.retirarAsignacion,
    ).toHaveBeenCalledOnce();

    confirmacion.mockRestore();
  });

  it('permite actualizar manualmente las asignaciones', async () => {
    const { contenedor, actualizar } = montarVista();

    await esperarCarga(contenedor);

    await actualizar();

    expect(
      mocks.obtenerDocentesAdministrador,
    ).toHaveBeenCalledTimes(2);

    expect(
      mocks.obtenerSeccionesAdministrador,
    ).toHaveBeenCalledTimes(2);

    expect(
      mocks.obtenerAsignacionesAdministrador,
    ).toHaveBeenCalledTimes(2);
  });
});
