
 // @vitest-environment jsdom

import {
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type {
  LecturaAdministrador,
} from '../administracion/lecturaAdministrador';

const mocks = vi.hoisted(() => ({
  obtenerLecturasAdministrador: vi.fn(),
  obtenerDetalleLecturaAdministrador: vi.fn(),
  crearLecturaAdministrador: vi.fn(),
  editarLecturaAdministrador: vi.fn(),
  cambiarPublicacionLectura: vi.fn(),
}));

vi.mock('../administracion/servicioLecturas', () => ({
  obtenerLecturasAdministrador:
    mocks.obtenerLecturasAdministrador,
  obtenerDetalleLecturaAdministrador:
    mocks.obtenerDetalleLecturaAdministrador,
  crearLecturaAdministrador:
    mocks.crearLecturaAdministrador,
  editarLecturaAdministrador:
    mocks.editarLecturaAdministrador,
  cambiarPublicacionLectura:
    mocks.cambiarPublicacionLectura,
}));

import {
  mostrarGestionLecturas,
} from './gestionLecturasVista';

const LECTURAS: LecturaAdministrador[] = [
  {
    id: 'lectura-1',
    titulo: 'El pequeno colibri',
    descripcion: 'Una historia sobre la naturaleza.',
    contenido: 'El colibri visitaba las flores.',
    imagen_url: null,
    grado: 3,
    nivel: 1,
    publicada: true,
    creado_en: '2026-12-01T00:00:00Z',
  },
  {
    id: 'lectura-2',
    titulo: 'La aventura del bosque',
    descripcion: 'Una aventura entre los arboles.',
    contenido: 'Un viaje por el bosque.',
    imagen_url: null,
    grado: 4,
    nivel: 2,
    publicada: false,
    creado_en: '2026-12-02T00:00:00Z',
  },
];

function montarVista() {
  const contenedor = document.createElement('div');
  document.body.append(contenedor);

  const alActualizar = vi.fn();

  mostrarGestionLecturas(contenedor, alActualizar);

  return {
    contenedor,
    alActualizar,
  };
}
beforeAll(() => {
  HTMLElement.prototype.scrollIntoView = vi.fn();
});

beforeEach(() => {
  vi.clearAllMocks();

  document.body.innerHTML = '';

  mocks.obtenerLecturasAdministrador.mockResolvedValue(
    LECTURAS,
  );
});

describe('Gestion de lecturas: interfaz', () => {
  it('carga y muestra la biblioteca educativa', async () => {
    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelectorAll('.gl-tarjeta'),
      ).toHaveLength(2);
    });

    expect(
      contenedor.textContent,
    ).toContain('El pequeno colibri');

    expect(
      contenedor.textContent,
    ).toContain('La aventura del bosque');

    expect(
      mocks.obtenerLecturasAdministrador,
    ).toHaveBeenCalledOnce();
  });

  it('actualiza los indicadores de publicaciones y borradores', async () => {
    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelector('[data-gl-total]')?.textContent,
      ).toBe('2');
    });

    expect(
      contenedor.querySelector('[data-gl-publicadas]')?.textContent,
    ).toBe('1');

    expect(
      contenedor.querySelector('[data-gl-borradores]')?.textContent,
    ).toBe('1');
  });

  it('filtra las lecturas mediante el buscador', async () => {
    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelectorAll('.gl-tarjeta'),
      ).toHaveLength(2);
    });

    const buscar =
      contenedor.querySelector<HTMLInputElement>(
        '[data-gl-buscar]',
      )!;

    buscar.value = 'colibri';
    buscar.dispatchEvent(new Event('input'));

    expect(
      contenedor.querySelectorAll('.gl-tarjeta'),
    ).toHaveLength(1);

    expect(
      contenedor.textContent,
    ).toContain('El pequeno colibri');
  });

  it('filtra las lecturas por grado y estado de publicacion', async () => {
    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelectorAll('.gl-tarjeta'),
      ).toHaveLength(2);
    });

    const filtroGrado =
      contenedor.querySelector<HTMLSelectElement>(
        '[data-gl-grado]',
      )!;

    const filtroEstado =
      contenedor.querySelector<HTMLSelectElement>(
        '[data-gl-estado]',
      )!;

    filtroGrado.value = '4';
    filtroGrado.dispatchEvent(new Event('change'));

    expect(
      contenedor.querySelectorAll('.gl-tarjeta'),
    ).toHaveLength(1);

    expect(
      contenedor.textContent,
    ).toContain('La aventura del bosque');

    filtroGrado.value = '';
    filtroEstado.value = 'publicada';
    filtroEstado.dispatchEvent(new Event('change'));

    expect(
      contenedor.querySelectorAll('.gl-tarjeta'),
    ).toHaveLength(1);

    expect(
      contenedor.textContent,
    ).toContain('El pequeno colibri');
  });


  it('muestra un error cuando no puede cargar la biblioteca', async () => {
    mocks.obtenerLecturasAdministrador.mockRejectedValueOnce(
      new Error('Error al consultar las lecturas'),
    );

    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(contenedor.textContent).toContain(
        'Error al consultar las lecturas',
      );
    });

    expect(
      contenedor.querySelector<HTMLElement>(
  '[data-gl-mensaje]',
)?.hidden,
    ).toBe(false);
  });

  it('permite reintentar la carga de la biblioteca', async () => {
    mocks.obtenerLecturasAdministrador
      .mockRejectedValueOnce(new Error('Error temporal'))
      .mockResolvedValueOnce(LECTURAS);

    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(
        contenedor.textContent,
      ).toContain('Reintentar');
    });

    const botonReintentar = Array.from(
      contenedor.querySelectorAll('button'),
    ).find((boton) => boton.textContent === 'Reintentar');

    expect(botonReintentar).toBeDefined();

    botonReintentar!.click();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelectorAll('.gl-tarjeta'),
      ).toHaveLength(2);
    });

    expect(
      mocks.obtenerLecturasAdministrador,
    ).toHaveBeenCalledTimes(2);
  });

  it('abre el formulario para crear una nueva lectura', async () => {
    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelectorAll('.gl-tarjeta'),
      ).toHaveLength(2);
    });

    const botonNueva = contenedor.querySelector<HTMLButtonElement>(
      '[data-gl-nueva]',
    )!;

    botonNueva.click();

    const editor = contenedor.querySelector<HTMLElement>(
      '[data-gl-editor]',
    )!;

    expect(editor.hidden).toBe(false);
    expect(editor.textContent).toContain('Nueva lectura');
    expect(editor.querySelector('input')).not.toBeNull();
  });

  it('permite cerrar el editor después de confirmar', async () => {
    const confirmacion = vi.spyOn(
      window,
      'confirm',
    ).mockReturnValue(true);

    const { contenedor } = montarVista();

    await vi.waitFor(() => {
      expect(
        contenedor.querySelectorAll('.gl-tarjeta'),
      ).toHaveLength(2);
    });

    contenedor.querySelector<HTMLButtonElement>(
      '[data-gl-nueva]',
    )!.click();

    const editor = contenedor.querySelector<HTMLElement>(
      '[data-gl-editor]',
    )!;

    expect(editor.hidden).toBe(false);

    const botonCerrar = Array.from(
      editor.querySelectorAll('button'),
    ).find((boton) => boton.textContent === 'Cerrar');

    botonCerrar!.click();

    expect(confirmacion).toHaveBeenCalled();
    expect(editor.hidden).toBe(true);

    confirmacion.mockRestore();
  });

});
