
// @vitest-environment jsdom

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type {
  PerfilUsuario,
} from '../autenticacion/perfilUsuario';

import type {
  ResumenAdministrador,
} from '../administracion/resumenAdministrador';

const mocks = vi.hoisted(() => ({
  obtenerResumenAdministrador: vi.fn<() => Promise<ResumenAdministrador>>(),

  mostrarGestionDocentes: vi.fn<
    (contenedor: HTMLElement, alActualizar: () => void) => void
  >(),

  mostrarGestionSecciones: vi.fn<
    (contenedor: HTMLElement, alActualizar: () => void) => void
  >(),

  mostrarGestionAsignaciones: vi.fn<
    (contenedor: HTMLElement) => () => Promise<void>
  >(),

  mostrarGestionLecturas: vi.fn<
    (contenedor: HTMLElement, alActualizar: () => void) => void
  >(),

  actualizarAsignaciones: vi.fn<() => Promise<void>>(),
}));

vi.mock('../administracion/servicioAdministrador', () => ({
  obtenerResumenAdministrador:
    mocks.obtenerResumenAdministrador,
}));

vi.mock('./gestionDocentesVista', () => ({
  mostrarGestionDocentes:
    mocks.mostrarGestionDocentes,
}));

vi.mock('./gestionSeccionesVista', () => ({
  mostrarGestionSecciones:
    mocks.mostrarGestionSecciones,
}));

vi.mock('./gestionAsignacionesVista', () => ({
  mostrarGestionAsignaciones:
    mocks.mostrarGestionAsignaciones,
}));

vi.mock('./gestionLecturasVista', () => ({
  mostrarGestionLecturas:
    mocks.mostrarGestionLecturas,
}));

import {
  mostrarPantallaAdministrador,
} from './pantallaAdministrador';

const PERFIL_PRUEBA: PerfilUsuario = {
  id: 'admin-1',
  nombres: 'Darleny',
  apellidos: 'Gomez',
  rol: 'administrador',
  seccion_id: null,
  activo: true,
};

const RESUMEN_PRUEBA: ResumenAdministrador = {
  totalDocentes: 5,
  totalEstudiantes: 80,
  totalSecciones: 4,
  totalLecturas: 20,
  lecturasPublicadas: 15,
};

function montarPantalla(
  perfil: PerfilUsuario = PERFIL_PRUEBA,
  alCerrarSesion: () => Promise<void> = vi.fn().mockResolvedValue(undefined),
) {
  const contenedor = document.createElement('div');

  document.body.appendChild(contenedor);

  mostrarPantallaAdministrador(
    contenedor,
    perfil,
    alCerrarSesion,
  );

  return {
    contenedor,
    alCerrarSesion,
    panel: contenedor.querySelector<HTMLElement>(
      '.admin-panel',
    )!,
  };
}

async function esperarResumen(
  contenedor: HTMLElement,
): Promise<void> {
  await vi.waitFor(() => {
    expect(
      contenedor.querySelector('#admin-total-docentes')?.textContent,
    ).toBe('5');
  });
}

function obtenerBoton(
  contenedor: HTMLElement,
  atributo: string,
): HTMLButtonElement {
  return contenedor.querySelector<HTMLButtonElement>(
    `[${atributo}]`,
  )!;
}

beforeEach(() => {
  vi.resetAllMocks();

  document.body.innerHTML = '';

  mocks.obtenerResumenAdministrador.mockResolvedValue(
    RESUMEN_PRUEBA,
  );

  mocks.actualizarAsignaciones.mockResolvedValue(undefined);

  mocks.mostrarGestionAsignaciones.mockReturnValue(
    mocks.actualizarAsignaciones,
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Pantalla administrador: interfaz', () => {

  it('muestra el panel administrativo', async () => {
    const { contenedor } = montarPantalla();

    await esperarResumen(contenedor);

    expect(contenedor.textContent).toContain(
      'Panel administrativo',
    );

    expect(contenedor.textContent).toContain(
      'Portal administrativo',
    );

    expect(
      contenedor.querySelector('.admin-panel'),
    ).not.toBeNull();
  });

  it('personaliza el saludo con los datos del administrador', async () => {
    const { contenedor } = montarPantalla();

    await esperarResumen(contenedor);

    expect(
      contenedor.querySelector('#admin-nombre')?.textContent,
    ).toBe('Darleny Gomez');

    expect(
      contenedor.querySelector('#admin-saludo')?.textContent,
    ).toBe('¡Hola, Darleny!');

    expect(
      contenedor.querySelector('.admin-avatar')?.textContent,
    ).toBe('D');
  });

  it('inicializa los cuatro módulos administrativos', async () => {
    const { panel } = montarPantalla();

    await esperarResumen(document.body);

    expect(
      mocks.mostrarGestionDocentes,
    ).toHaveBeenCalledWith(
      panel.querySelector('#admin-lista-docentes'),
      expect.any(Function),
    );

    expect(
      mocks.mostrarGestionSecciones,
    ).toHaveBeenCalledWith(
      panel.querySelector('#admin-lista-secciones'),
      expect.any(Function),
    );

    expect(
      mocks.mostrarGestionAsignaciones,
    ).toHaveBeenCalledWith(
      panel.querySelector('#admin-lista-asignaciones'),
    );

    expect(
      mocks.mostrarGestionLecturas,
    ).toHaveBeenCalledWith(
      panel.querySelector('#admin-lista-lecturas'),
      expect.any(Function),
    );
  });

  it('muestra correctamente los indicadores administrativos', async () => {
    const { contenedor } = montarPantalla();

    await esperarResumen(contenedor);

    expect(
      contenedor.querySelector('#admin-total-docentes')?.textContent,
    ).toBe('5');

    expect(
      contenedor.querySelector('#admin-total-estudiantes')?.textContent,
    ).toBe('80');

    expect(
      contenedor.querySelector('#admin-total-secciones')?.textContent,
    ).toBe('4');

    expect(
      contenedor.querySelector('#admin-total-lecturas')?.textContent,
    ).toBe('20');
  });

  it('calcula correctamente el porcentaje de lecturas publicadas', async () => {
    const { contenedor } = montarPantalla();

    await esperarResumen(contenedor);

    expect(
      contenedor.querySelector('#admin-porcentaje-publicado')?.textContent,
    ).toBe('75%');

    expect(
      contenedor.querySelector<HTMLProgressElement>(
        '#admin-barra-publicaciones',
      )?.value,
    ).toBe(75);
  });

  it('muestra la cantidad de lecturas publicadas', async () => {
    const { contenedor } = montarPantalla();

    await esperarResumen(contenedor);

    expect(
      contenedor.querySelector('#admin-estado-publicaciones')?.textContent,
    ).toBe('15 de 20 lecturas publicadas');
  });

  it('calcula cero por ciento cuando no existen lecturas', async () => {
    mocks.obtenerResumenAdministrador.mockResolvedValue({
      ...RESUMEN_PRUEBA,
      totalLecturas: 0,
      lecturasPublicadas: 0,
    });

    const { contenedor } = montarPantalla();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelector('#admin-porcentaje-publicado')?.textContent,
      ).toBe('0%');
    });

    expect(
      contenedor.querySelector<HTMLProgressElement>(
        '#admin-barra-publicaciones',
      )?.value,
    ).toBe(0);
  });

  it('limita el porcentaje de publicaciones a cien', async () => {
    mocks.obtenerResumenAdministrador.mockResolvedValue({
      ...RESUMEN_PRUEBA,
      totalLecturas: 10,
      lecturasPublicadas: 15,
    });

    const { contenedor } = montarPantalla();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelector('#admin-porcentaje-publicado')?.textContent,
      ).toBe('100%');
    });

    expect(
      contenedor.querySelector<HTMLProgressElement>(
        '#admin-barra-publicaciones',
      )?.value,
    ).toBe(100);
  });

  it('muestra un error y permite reintentar cuando falla el resumen', async () => {
    mocks.obtenerResumenAdministrador
      .mockRejectedValueOnce(new Error('Error de conexión'))
      .mockResolvedValueOnce(RESUMEN_PRUEBA);

    const { contenedor } = montarPantalla();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelector('#admin-mensaje-resumen')?.textContent,
      ).toContain('No pudimos cargar los indicadores.');
    });

    const boton = obtenerBoton(
      contenedor,
      'data-reintentar-resumen',
    );

    expect(boton.hidden).toBe(false);

    boton.click();

    await esperarResumen(contenedor);

    expect(
      mocks.obtenerResumenAdministrador,
    ).toHaveBeenCalledTimes(2);

    expect(boton.hidden).toBe(true);
  });

  it('actualiza el resumen después de modificar los docentes', async () => {
    const { contenedor } = montarPantalla();

    await esperarResumen(contenedor);

    const alActualizar =
      mocks.mostrarGestionDocentes.mock.calls[0][1];

    alActualizar();

    await vi.waitFor(() => {
      expect(
        mocks.obtenerResumenAdministrador,
      ).toHaveBeenCalledTimes(2);
    });

    expect(
      mocks.actualizarAsignaciones,
    ).toHaveBeenCalledOnce();
  });

  it('actualiza el resumen después de modificar las secciones', async () => {
    const { contenedor } = montarPantalla();

    await esperarResumen(contenedor);

    const alActualizar =
      mocks.mostrarGestionSecciones.mock.calls[0][1];

    alActualizar();

    await vi.waitFor(() => {
      expect(
        mocks.obtenerResumenAdministrador,
      ).toHaveBeenCalledTimes(2);
    });

    expect(
      mocks.actualizarAsignaciones,
    ).toHaveBeenCalledOnce();
  });

  it('actualiza el resumen después de modificar las lecturas', async () => {
    const { contenedor } = montarPantalla();

    await esperarResumen(contenedor);

    const alActualizar =
      mocks.mostrarGestionLecturas.mock.calls[0][1];

    alActualizar();

    await vi.waitFor(() => {
      expect(
        mocks.obtenerResumenAdministrador,
      ).toHaveBeenCalledTimes(2);
    });
  });

  it('ejecuta correctamente el cierre de sesión', async () => {
    const alCerrarSesion = vi.fn().mockResolvedValue(undefined);

    const { contenedor } = montarPantalla(
      PERFIL_PRUEBA,
      alCerrarSesion,
    );

    await esperarResumen(contenedor);

    obtenerBoton(
      contenedor,
      'data-cerrar-sesion',
    ).click();

    await vi.waitFor(() => {
      expect(alCerrarSesion).toHaveBeenCalledOnce();
    });
  });

  it('muestra un error cuando falla el cierre de sesión', async () => {
    const alCerrarSesion = vi.fn().mockRejectedValue(
      new Error('Error de autenticación'),
    );

    const { contenedor } = montarPantalla(
      PERFIL_PRUEBA,
      alCerrarSesion,
    );

    await esperarResumen(contenedor);

    const boton = obtenerBoton(
      contenedor,
      'data-cerrar-sesion',
    );

    boton.click();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelector('#admin-error-sesion')?.textContent,
      ).toContain('No se pudo cerrar la sesión.');
    });

    expect(boton.disabled).toBe(false);
  });

  it('evita actualizar el panel cuando ya fue desconectado', async () => {
    let resolver!: (resumen: ResumenAdministrador) => void;

    mocks.obtenerResumenAdministrador.mockReturnValue(
      new Promise((resolve) => {
        resolver = resolve;
      }),
    );

    const { panel } = montarPantalla();

    panel.remove();

    resolver(RESUMEN_PRUEBA);

    await vi.waitFor(() => {
      expect(
        mocks.obtenerResumenAdministrador,
      ).toHaveBeenCalledOnce();
    });

    expect(panel.isConnected).toBe(false);
  });

});
