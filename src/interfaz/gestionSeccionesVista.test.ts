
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
  SeccionAdministrador,
} from '../administracion/seccionAdministrador';

const mocks = vi.hoisted(() => ({
  obtenerSeccionesAdministrador: vi.fn(),
  crearSeccion: vi.fn(),
  actualizarNombreSeccion: vi.fn(),
  cambiarEstadoSeccion: vi.fn(),
}));

vi.mock('../administracion/servicioSecciones', () => ({
  obtenerSeccionesAdministrador:
    mocks.obtenerSeccionesAdministrador,
  crearSeccion: mocks.crearSeccion,
  actualizarNombreSeccion:
    mocks.actualizarNombreSeccion,
  cambiarEstadoSeccion:
    mocks.cambiarEstadoSeccion,
}));

import {
  mostrarGestionSecciones,
} from './gestionSeccionesVista';

const SECCIONES: SeccionAdministrador[] = [
  {
    id: 1,
    grado: 3,
    seccion: 'A',
    anio_lectivo: 2026,
    activa: true,
  },
  {
    id: 2,
    grado: 3,
    seccion: 'B',
    anio_lectivo: 2026,
    activa: true,
  },
  {
    id: 3,
    grado: 4,
    seccion: 'A',
    anio_lectivo: 2026,
    activa: false,
  },
];

function montarVista() {
  const contenedor = document.createElement('div');

  document.body.append(contenedor);

  const alActualizar = vi.fn();

  mostrarGestionSecciones(
    contenedor,
    alActualizar,
  );

  return {
    contenedor,
    alActualizar,
  };
}

async function esperarCarga(
  contenedor: HTMLElement,
): Promise<void> {
  await vi.waitFor(() => {
    expect(
      contenedor.querySelector('[data-total]')?.textContent,
    ).toBe('3');
  });
}

function obtenerCampo(
  contenedor: HTMLElement,
  nombre: string,
): HTMLInputElement | HTMLSelectElement {
  return contenedor.querySelector<HTMLInputElement | HTMLSelectElement>(
    `[name="${nombre}"]`,
  )!;
}

function obtenerBoton(
  contenedor: HTMLElement,
  selector: string,
): HTMLButtonElement {
  return contenedor.querySelector<HTMLButtonElement>(
    selector,
  )!;
}

function abrirFormulario(
  contenedor: HTMLElement,
): void {
  obtenerBoton(
    contenedor,
    '[data-nueva-seccion]',
  ).click();
}

function enviarFormulario(
  contenedor: HTMLElement,
): void {
  contenedor
    .querySelector<HTMLFormElement>('[data-formulario]')!
    .dispatchEvent(
      new Event('submit', {
        bubbles: true,
        cancelable: true,
      }),
    );
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.resetAllMocks();

  document.body.innerHTML = '';

  mocks.obtenerSeccionesAdministrador.mockResolvedValue(
    SECCIONES,
  );

  mocks.crearSeccion.mockResolvedValue(undefined);

  mocks.actualizarNombreSeccion.mockResolvedValue(
    undefined,
  );

  mocks.cambiarEstadoSeccion.mockResolvedValue(
    undefined,
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Gestion de secciones: interfaz', () => {
  it('carga y muestra las secciones existentes', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    expect(contenedor.textContent).toContain('Sección A');
    expect(contenedor.textContent).toContain('Sección B');
    expect(contenedor.textContent).toContain('Sección A');

    expect(
      mocks.obtenerSeccionesAdministrador,
    ).toHaveBeenCalledOnce();
  });

  it('actualiza correctamente los indicadores', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    expect(
      contenedor.querySelector('[data-total]')?.textContent,
    ).toBe('3');

    expect(
      contenedor.querySelector('[data-activas]')?.textContent,
    ).toBe('2');

    expect(
      contenedor.querySelector('[data-inactivas]')?.textContent,
    ).toBe('1');
  });

  it('identifica correctamente los estados de las secciones', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    const estados = Array.from(
      contenedor.querySelectorAll('[data-estado]'),
    ).map((elemento) => elemento.textContent);

    expect(estados).toEqual([
      'Activa',
      'Activa',
      'Inactiva',
    ]);
  });

  it('muestra un mensaje cuando no existen secciones', async () => {
    mocks.obtenerSeccionesAdministrador.mockResolvedValue([]);

    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelector('[data-total]')?.textContent,
      ).toBe('0');
    });

    expect(
      contenedor.querySelector('.gs-vacio')?.textContent,
    ).toContain('Todavía no hay secciones registradas.');
  });

  it('muestra un error y permite reintentar cuando falla la carga', async () => {
    mocks.obtenerSeccionesAdministrador
      .mockRejectedValueOnce(new Error('Error de conexión'))
      .mockResolvedValueOnce(SECCIONES);

    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelector<HTMLButtonElement>('[data-reintentar]')?.hidden
      ).toBe(false);
    });

    expect(contenedor.textContent).toContain(
      'No se pudieron cargar las secciones.',
    );

    obtenerBoton(
      contenedor,
      '[data-reintentar]',
    ).click();

    await esperarCarga(contenedor);

    expect(
      mocks.obtenerSeccionesAdministrador,
    ).toHaveBeenCalledTimes(2);
  });

  it('abre el formulario para crear una nueva sección', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    abrirFormulario(contenedor);

    const formulario = contenedor.querySelector<HTMLFormElement>(
      '[data-formulario]',
    )!;

    expect(formulario.hidden).toBe(false);

    expect(
      contenedor.querySelector('[data-titulo-formulario]')?.textContent,
    ).toBe('Nueva sección');

    expect(
      obtenerCampo(contenedor, 'grado').value,
    ).toBe('3');
  });

  it('permite cancelar la creación de una sección', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    abrirFormulario(contenedor);

    obtenerCampo(contenedor, 'seccion').value = 'C';

    obtenerBoton(
      contenedor,
      '[data-cancelar]',
    ).click();

    expect(
      contenedor.querySelector<HTMLFormElement>(
        '[data-formulario]',
      )?.hidden,
    ).toBe(true);

    expect(mocks.crearSeccion).not.toHaveBeenCalled();
  });

  it('crea una sección correctamente', async () => {
    const { contenedor, alActualizar } = montarVista();

    await esperarCarga(contenedor);

    abrirFormulario(contenedor);

    obtenerCampo(contenedor, 'grado').value = '3';
    obtenerCampo(contenedor, 'seccion').value = 'C';
    obtenerCampo(contenedor, 'anio').value = '2026';

    enviarFormulario(contenedor);

    await vi.waitFor(() => {
      expect(mocks.crearSeccion).toHaveBeenCalledWith({
        grado: 3,
        seccion: 'C',
        anio_lectivo: 2026,
      });
    });

    await vi.waitFor(() => {
      expect(alActualizar).toHaveBeenCalledOnce();
    });

    expect(
      contenedor.querySelector<HTMLFormElement>(
        '[data-formulario]',
      )?.hidden,
    ).toBe(true);
  });

  it('muestra un mensaje cuando falla la creación', async () => {
    mocks.crearSeccion.mockRejectedValue(
      new Error('La sección ya existe.'),
    );

    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    abrirFormulario(contenedor);

    obtenerCampo(contenedor, 'seccion').value = 'A';

    enviarFormulario(contenedor);

    await vi.waitFor(() => {
      expect(
        contenedor.querySelector('[data-mensaje]')?.textContent,
      ).toBe('La sección ya existe.');
    });

    expect(
  contenedor.querySelector<HTMLButtonElement>('[data-reintentar]')?.hidden
).toBe(true);
  });

  it('abre el formulario de edición con los datos existentes', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(
      contenedor,
      '[data-editar]',
    ).click();

    expect(
  contenedor.querySelector<HTMLButtonElement>('[data-reintentar]')?.hidden
).toBe(true);

    expect(
      contenedor.querySelector('[data-titulo-formulario]')?.textContent,
    ).toBe('Editar nombre de sección');

    expect(
      obtenerCampo(contenedor, 'seccion').value,
    ).toBe('A');

    expect(
      obtenerCampo(contenedor, 'grado').disabled,
    ).toBe(true);

    expect(
      obtenerCampo(contenedor, 'anio').disabled,
    ).toBe(true);
  });

  it('actualiza el nombre de una sección correctamente', async () => {
    const { contenedor, alActualizar } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(
      contenedor,
      '[data-editar]',
    ).click();

    obtenerCampo(contenedor, 'seccion').value = 'C';

    enviarFormulario(contenedor);

    await vi.waitFor(() => {
      expect(
        mocks.actualizarNombreSeccion,
      ).toHaveBeenCalledWith(1, 'C');
    });

    await vi.waitFor(() => {
      expect(alActualizar).toHaveBeenCalledOnce();
    });
  });

  it('muestra un error cuando falla la edición', async () => {
    mocks.actualizarNombreSeccion.mockRejectedValue(
      new Error('No se pudo actualizar el nombre.'),
    );

    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(
      contenedor,
      '[data-editar]',
    ).click();

    obtenerCampo(contenedor, 'seccion').value = 'C';

    enviarFormulario(contenedor);

    await vi.waitFor(() => {
      expect(
        contenedor.querySelector('[data-mensaje]')?.textContent,
      ).toBe('No se pudo actualizar el nombre.');
    });
  });

  it('permite cancelar la desactivación de una sección', async () => {
    const confirmacion = vi.spyOn(
      window,
      'confirm',
    ).mockReturnValue(false);

    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(
      contenedor,
      '[data-cambiar-estado]',
    ).click();

    expect(confirmacion).toHaveBeenCalledOnce();

    expect(mocks.cambiarEstadoSeccion).not.toHaveBeenCalled();
  });

  it('desactiva una sección después de confirmar', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const { contenedor, alActualizar } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(
      contenedor,
      '[data-cambiar-estado]',
    ).click();

    await vi.waitFor(() => {
      expect(mocks.cambiarEstadoSeccion).toHaveBeenCalledWith(
        1,
        false,
      );
    });

    await vi.waitFor(() => {
      expect(alActualizar).toHaveBeenCalledOnce();
    });
  });

  it('permite activar una sección después de confirmar', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const { contenedor, alActualizar } = montarVista();

    await esperarCarga(contenedor);

    const botones = contenedor.querySelectorAll<HTMLButtonElement>(
      '[data-cambiar-estado]',
    );

    botones[2].click();

    await vi.waitFor(() => {
      expect(mocks.cambiarEstadoSeccion).toHaveBeenCalledWith(
        3,
        true,
      );
    });

    await vi.waitFor(() => {
      expect(alActualizar).toHaveBeenCalledOnce();
    });
  });

  it('muestra un error cuando falla el cambio de estado', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    mocks.cambiarEstadoSeccion.mockRejectedValue(
      new Error('No se pudo cambiar el estado.'),
    );

    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(
      contenedor,
      '[data-cambiar-estado]',
    ).click();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelector('[data-mensaje]')?.textContent,
      ).toBe('No se pudo cambiar el estado.');
    });
  });

  it('permite actualizar manualmente el listado', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    await vi.waitFor(() => {
      expect(
        mocks.obtenerSeccionesAdministrador,
      ).toHaveBeenCalledOnce();
    });

    mocks.obtenerSeccionesAdministrador.mockClear();

    obtenerBoton(
      contenedor,
      '[data-reintentar]',
    ).hidden = false;

    obtenerBoton(
      contenedor,
      '[data-reintentar]',
    ).click();

    await vi.waitFor(() => {
      expect(
        mocks.obtenerSeccionesAdministrador,
      ).toHaveBeenCalledOnce();
    });
  });
});
