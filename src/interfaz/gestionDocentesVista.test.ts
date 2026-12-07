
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
  DocenteAdministrador,
} from '../administracion/docenteAdministrador';

const mocks = vi.hoisted(() => ({
  obtenerDocentesAdministrador: vi.fn(),
  actualizarDatosDocente: vi.fn(),
  cambiarEstadoDocente: vi.fn(),
  registrarDocente: vi.fn(),
}));

vi.mock('../administracion/servicioDocentes', () => ({
  obtenerDocentesAdministrador:
    mocks.obtenerDocentesAdministrador,
  actualizarDatosDocente:
    mocks.actualizarDatosDocente,
  cambiarEstadoDocente:
    mocks.cambiarEstadoDocente,
}));

vi.mock('../administracion/servicioRegistroDocente', () => ({
  registrarDocente: mocks.registrarDocente,
}));

import {
  mostrarGestionDocentes,
} from './gestionDocentesVista';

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

function montarVista() {
  const contenedor = document.createElement('div');

  document.body.append(contenedor);

  const alActualizar = vi.fn();

  mostrarGestionDocentes(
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
      contenedor.querySelector('#gd-total')?.textContent,
    ).toBe('3');
  });
}

function obtenerCampo(
  contenedor: HTMLElement,
  nombre: string,
): HTMLInputElement {
  return contenedor.querySelector<HTMLInputElement>(
    `[name="${nombre}"]`,
  )!;
}

function completarRegistro(
  contenedor: HTMLElement,
): void {
  obtenerCampo(contenedor, 'nombres').value = 'Laura';
  obtenerCampo(contenedor, 'apellidos').value = 'Ramirez';
  obtenerCampo(contenedor, 'correo').value = 'laura@ejemplo.com';
  obtenerCampo(contenedor, 'contrasena').value = 'ClaveSegura123';
}

function enviarFormulario(
  contenedor: HTMLElement,
): void {
  const formulario =
    contenedor.querySelector<HTMLFormElement>(
      '#gd-formulario',
    )!;

  formulario.dispatchEvent(
    new Event('submit', {
      bubbles: true,
      cancelable: true,
    }),
  );
}

function obtenerBoton(
  contenedor: HTMLElement,
  texto: string,
): HTMLButtonElement {
  return Array.from(
    contenedor.querySelectorAll<HTMLButtonElement>('button'),
  ).find(
    (boton) => boton.textContent?.trim() === texto,
  )!;
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.resetAllMocks();

  document.body.innerHTML = '';

  Object.defineProperty(
    HTMLElement.prototype,
    'scrollIntoView',
    {
      configurable: true,
      value: vi.fn(),
    },
  );

  mocks.obtenerDocentesAdministrador.mockResolvedValue(
    DOCENTES,
  );

  mocks.actualizarDatosDocente.mockResolvedValue(undefined);

  mocks.cambiarEstadoDocente.mockResolvedValue(undefined);

  mocks.registrarDocente.mockResolvedValue(undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Gestion de docentes: interfaz', () => {
  it('carga y muestra los docentes existentes', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    expect(contenedor.textContent).toContain('Ana Martinez');
    expect(contenedor.textContent).toContain('Carlos Lopez');
    expect(contenedor.textContent).toContain('Maria Garcia');

    expect(
      mocks.obtenerDocentesAdministrador,
    ).toHaveBeenCalledOnce();
  });

  it('actualiza correctamente los indicadores', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    expect(
      contenedor.querySelector('#gd-total')?.textContent,
    ).toBe('3');

    expect(
      contenedor.querySelector('#gd-activos')?.textContent,
    ).toBe('2');

    expect(
      contenedor.querySelector('#gd-inactivos')?.textContent,
    ).toBe('1');
  });

  it('identifica correctamente los estados de los docentes', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    expect(
      contenedor.querySelectorAll('.gd-estado-activo'),
    ).toHaveLength(2);

    expect(
      contenedor.querySelectorAll('.gd-estado-inactivo'),
    ).toHaveLength(1);
  });

  it('muestra un mensaje cuando no existen docentes', async () => {
    mocks.obtenerDocentesAdministrador.mockResolvedValue([]);

    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelector('.gd-vacio')?.textContent,
      ).toContain('Todavía no hay docentes registrados.');
    });

    expect(
      contenedor.querySelector('#gd-total')?.textContent,
    ).toBe('0');

    expect(
      contenedor.querySelector('#gd-activos')?.textContent,
    ).toBe('0');

    expect(
      contenedor.querySelector('#gd-inactivos')?.textContent,
    ).toBe('0');
  });

  it('muestra un error y permite reintentar cuando falla la carga', async () => {
    mocks.obtenerDocentesAdministrador
      .mockRejectedValueOnce(new Error('Error de conexion'))
      .mockResolvedValue(DOCENTES);

    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(contenedor.textContent).toContain(
        'No se pudieron cargar los docentes.',
      );
    });

    const boton = contenedor.querySelector<HTMLButtonElement>(
      '#gd-reintentar',
    )!;

    expect(boton.hidden).toBe(false);

    boton.click();

    await esperarCarga(contenedor);

    expect(
      mocks.obtenerDocentesAdministrador,
    ).toHaveBeenCalledTimes(2);

    expect(boton.hidden).toBe(true);
  });

  it('registra un docente correctamente', async () => {
    const { contenedor, alActualizar } = montarVista();

    await esperarCarga(contenedor);

    completarRegistro(contenedor);

    enviarFormulario(contenedor);

    await vi.waitFor(() => {
      expect(mocks.registrarDocente).toHaveBeenCalledWith({
        nombres: 'Laura',
        apellidos: 'Ramirez',
        correo: 'laura@ejemplo.com',
        contrasena: 'ClaveSegura123',
      });
    });

    await vi.waitFor(() => {
      expect(contenedor.textContent).toContain(
        'Docente registrado correctamente.',
      );
    });

    expect(
      mocks.obtenerDocentesAdministrador,
    ).toHaveBeenCalledTimes(2);

    await vi.waitFor(() => {
  expect(alActualizar).toHaveBeenCalledOnce();
});
  });

  it('rechaza nombres y apellidos vacios', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    obtenerCampo(contenedor, 'nombres').value = '   ';
    obtenerCampo(contenedor, 'apellidos').value = '   ';

    enviarFormulario(contenedor);

    expect(contenedor.textContent).toContain(
      'Ingresa los nombres y apellidos del docente.',
    );

    expect(mocks.registrarDocente).not.toHaveBeenCalled();
  });

  it('rechaza contraseñas con menos de ocho caracteres', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    completarRegistro(contenedor);

    obtenerCampo(contenedor, 'contrasena').value = 'abc123';

    enviarFormulario(contenedor);

    expect(contenedor.textContent).toContain(
      'La contraseña debe tener al menos 8 caracteres',
    );

    expect(mocks.registrarDocente).not.toHaveBeenCalled();
  });

  it('rechaza contraseñas que superan los 72 bytes', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    completarRegistro(contenedor);

    obtenerCampo(contenedor, 'contrasena').value =
      'a'.repeat(69) + '😀';

    enviarFormulario(contenedor);

    expect(contenedor.textContent).toContain(
      'no superar 72 bytes.',
    );

    expect(mocks.registrarDocente).not.toHaveBeenCalled();
  });

  it('muestra un error cuando falla el registro', async () => {
    mocks.registrarDocente.mockRejectedValueOnce(
      new Error('El correo ya está registrado.'),
    );

    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    completarRegistro(contenedor);

    enviarFormulario(contenedor);

    await vi.waitFor(() => {
      expect(contenedor.textContent).toContain(
        'El correo ya está registrado.',
      );
    });

    expect(mocks.registrarDocente).toHaveBeenCalledOnce();
  });

  it('abre el formulario de edición con los datos del docente', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(contenedor, 'Editar').click();

    expect(
      obtenerCampo(contenedor, 'nombres').value,
    ).toBe('Ana');

    expect(
      obtenerCampo(contenedor, 'apellidos').value,
    ).toBe('Martinez');

    expect(
      contenedor.querySelector('#gd-titulo-formulario')?.textContent,
    ).toBe('Editar datos del docente');

    expect(
      contenedor.querySelector<HTMLElement>('#gd-campo-correo')?.hidden
    ).toBe(true);

    expect(
      contenedor.querySelector<HTMLElement>('#gd-campo-contrasena')?.hidden
    ).toBe(true);

    expect(
      contenedor.querySelector<HTMLButtonElement>('#gd-cancelar')?.hidden,
    ).toBe(false);
  });

  it('actualiza los datos de un docente correctamente', async () => {
    const { contenedor, alActualizar } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(contenedor, 'Editar').click();

    obtenerCampo(contenedor, 'nombres').value = 'Ana Maria';
    obtenerCampo(contenedor, 'apellidos').value = 'Martinez Lopez';

    enviarFormulario(contenedor);

    await vi.waitFor(() => {
      expect(mocks.actualizarDatosDocente).toHaveBeenCalledWith(
        'docente-1',
        {
          nombres: 'Ana Maria',
          apellidos: 'Martinez Lopez',
        },
      );
    });

    await vi.waitFor(() => {
      expect(contenedor.textContent).toContain(
        'Datos del docente actualizados correctamente.',
      );
    });

    await vi.waitFor(() => {
  expect(alActualizar).toHaveBeenCalledOnce();
});
  });

  it('permite cancelar una edición', async () => {
    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(contenedor, 'Editar').click();

    obtenerCampo(contenedor, 'nombres').value = 'Nombre temporal';

    obtenerBoton(contenedor, 'Cancelar edición').click();

    expect(
      obtenerCampo(contenedor, 'nombres').value,
    ).toBe('');

    expect(
      contenedor.querySelector('#gd-titulo-formulario')?.textContent,
    ).toBe('Registrar nuevo docente');

    expect(
      contenedor.querySelector<HTMLButtonElement>('#gd-campo-correo input')?.disabled,
    ).toBe(false);
  });

  it('muestra un error cuando falla la actualización de datos', async () => {
    mocks.actualizarDatosDocente.mockRejectedValueOnce(
      new Error('No se pudieron actualizar los datos.'),
    );

    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(contenedor, 'Editar').click();

    obtenerCampo(contenedor, 'nombres').value = 'Ana Maria';

    enviarFormulario(contenedor);

    await vi.waitFor(() => {
      expect(contenedor.textContent).toContain(
        'No se pudieron actualizar los datos.',
      );
    });
  });

  it('permite cancelar la desactivación de un docente', async () => {
    const confirmacion = vi.spyOn(
      window,
      'confirm',
    ).mockReturnValue(false);

    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(contenedor, 'Desactivar').click();

    expect(confirmacion).toHaveBeenCalledOnce();

    expect(mocks.cambiarEstadoDocente).not.toHaveBeenCalled();
  });

  it('desactiva un docente después de confirmar', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const { contenedor, alActualizar } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(contenedor, 'Desactivar').click();

    await vi.waitFor(() => {
      expect(mocks.cambiarEstadoDocente).toHaveBeenCalledWith(
        'docente-1',
        false,
      );
    });

    await vi.waitFor(() => {
      expect(contenedor.textContent).toContain(
        'Docente desactivado correctamente.',
      );
    });

   await vi.waitFor(() => {
  expect(alActualizar).toHaveBeenCalledOnce();
});
  });

  it('permite reactivar un docente después de confirmar', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(contenedor, 'Reactivar').click();

    await vi.waitFor(() => {
      expect(mocks.cambiarEstadoDocente).toHaveBeenCalledWith(
        'docente-3',
        true,
      );
    });

    await vi.waitFor(() => {
      expect(contenedor.textContent).toContain(
        'Docente reactivado correctamente.',
      );
    });
  });

  it('muestra un error cuando falla el cambio de estado', async () => {
    mocks.cambiarEstadoDocente.mockRejectedValueOnce(
      new Error('No se pudo actualizar el estado.'),
    );

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const { contenedor } = montarVista();

    await esperarCarga(contenedor);

    obtenerBoton(contenedor, 'Desactivar').click();

    await vi.waitFor(() => {
      expect(contenedor.textContent).toContain(
        'No se pudo actualizar el estado.',
      );
    });

    expect(mocks.cambiarEstadoDocente).toHaveBeenCalledOnce();
  });
});
