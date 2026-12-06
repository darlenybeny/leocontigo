import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type {
  DatosLecturaAdministrador,
  DatosPreguntaAdministrador,
} from './lecturaAdministrador';

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  order: vi.fn(),
  rpc: vi.fn(),
}));

vi.mock('../infraestructura/supabase', () => ({
  supabase: {
    from: mocks.from,
    rpc: mocks.rpc,
  },
}));

import {
  obtenerLecturasAdministrador,
  obtenerDetalleLecturaAdministrador,
  crearLecturaAdministrador,
  editarLecturaAdministrador,
  cambiarPublicacionLectura,
} from './servicioLecturas';

const ID_LECTURA =
  'bfb278cf-37f1-4e38-aaa0-61c32a7e74da';

const OTRO_ID =
  '94dc9779-b819-41d2-89bd-88d0adf4bd24';

const ID_PREGUNTA =
  'd433418a-e6b2-47b7-867c-5a00ba30d2e3';

const DATOS_LECTURA: DatosLecturaAdministrador = {
  titulo: 'El pequeno colibri',
  descripcion: 'Una historia sobre la naturaleza.',
  contenido: 'Un colibri visitaba las flores del jardin.',
  imagen_url: null,
  grado: 3,
  nivel: 1,
};

const PREGUNTA: DatosPreguntaAdministrador = {
  enunciado: 'Que animal visitaba las flores?',
  opciones: ['Un colibri', 'Una abeja', 'Una mariposa'],
  respuesta_correcta: 'Un colibri',
  explicacion: 'El colibri visitaba las flores.',
};

const LECTURA = {
  ...DATOS_LECTURA,
  id: ID_LECTURA,
  publicada: false,
  creado_en: '2026-12-06T00:00:00Z',
};

const DETALLE = {
  lectura: LECTURA,
  preguntas: [
    {
      ...PREGUNTA,
      id: ID_PREGUNTA,
      orden: 1,
    },
  ],
  total_intentos: 0,
  editable: true,
};

beforeEach(() => {
  vi.resetAllMocks();

  mocks.from.mockReturnValue({
    select: mocks.select,
  });

  mocks.select.mockReturnValue({
    order: mocks.order,
  });

  mocks.order
    .mockReturnValueOnce({ order: mocks.order })
    .mockReturnValueOnce({ order: mocks.order })
    .mockResolvedValueOnce({
      data: [LECTURA],
      error: null,
    });

  mocks.rpc.mockResolvedValue({
    data: ID_LECTURA,
    error: null,
  });
});

// =====================================================
// 1. CONSULTAR LISTADO DE LECTURAS
// =====================================================

describe('obtenerLecturasAdministrador', () => {
  it('devuelve las lecturas almacenadas', async () => {
    const resultado =
      await obtenerLecturasAdministrador();

    expect(resultado).toEqual([LECTURA]);
    expect(mocks.from).toHaveBeenCalledWith('lecturas');
  });

  it('ordena por grado, nivel y titulo', async () => {
    await obtenerLecturasAdministrador();

    expect(mocks.order).toHaveBeenNthCalledWith(
      1, 'grado', { ascending: true },
    );

    expect(mocks.order).toHaveBeenNthCalledWith(
      2, 'nivel', { ascending: true },
    );

    expect(mocks.order).toHaveBeenNthCalledWith(
      3, 'titulo', { ascending: true },
    );
  });

  it('devuelve un listado vacio correctamente', async () => {
    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce({ order: mocks.order })
      .mockReturnValueOnce({ order: mocks.order })
      .mockResolvedValueOnce({
        data: [],
        error: null,
      });

    await expect(
      obtenerLecturasAdministrador(),
    ).resolves.toEqual([]);
  });

  it('rechaza una respuesta invalida', async () => {
    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce({ order: mocks.order })
      .mockReturnValueOnce({ order: mocks.order })
      .mockResolvedValueOnce({
        data: null,
        error: null,
      });

    await expect(
      obtenerLecturasAdministrador(),
    ).rejects.toThrow('listado valido');
  });

  it('maneja errores de Supabase', async () => {
    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce({ order: mocks.order })
      .mockReturnValueOnce({ order: mocks.order })
      .mockResolvedValueOnce({
        data: null,
        error: { code: 'XX000' },
      });

    await expect(
      obtenerLecturasAdministrador(),
    ).rejects.toThrow(
      'No se pudieron obtener las lecturas.',
    );
  });
});

// =====================================================
// 2. CONSULTAR DETALLE ADMINISTRATIVO
// =====================================================

describe('obtenerDetalleLecturaAdministrador', () => {
  it('devuelve la lectura con sus preguntas', async () => {
    mocks.rpc.mockResolvedValue({
      data: DETALLE,
      error: null,
    });

    await expect(
      obtenerDetalleLecturaAdministrador(ID_LECTURA),
    ).resolves.toEqual(DETALLE);

    expect(mocks.rpc).toHaveBeenCalledWith(
      'obtener_lectura_administrador',
      { p_lectura_id: ID_LECTURA },
    );
  });

  it('rechaza un identificador invalido', async () => {
    await expect(
      obtenerDetalleLecturaAdministrador('invalido'),
    ).rejects.toThrow('Identificador');

    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('rechaza un detalle nulo', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: null,
    });

    await expect(
      obtenerDetalleLecturaAdministrador(ID_LECTURA),
    ).rejects.toThrow('detalle valido');
  });

  it('rechaza un detalle de otra lectura', async () => {
    mocks.rpc.mockResolvedValue({
      data: {
        ...DETALLE,
        lectura: {
          ...LECTURA,
          id: OTRO_ID,
        },
      },
      error: null,
    });

    await expect(
      obtenerDetalleLecturaAdministrador(ID_LECTURA),
    ).rejects.toThrow('detalle valido');
  });

  it('rechaza preguntas con formato invalido', async () => {
    mocks.rpc.mockResolvedValue({
      data: {
        ...DETALLE,
        preguntas: null,
      },
      error: null,
    });

    await expect(
      obtenerDetalleLecturaAdministrador(ID_LECTURA),
    ).rejects.toThrow('detalle valido');
  });

  it('rechaza un total de intentos negativo', async () => {
    mocks.rpc.mockResolvedValue({
      data: {
        ...DETALLE,
        total_intentos: -1,
      },
      error: null,
    });

    await expect(
      obtenerDetalleLecturaAdministrador(ID_LECTURA),
    ).rejects.toThrow('detalle valido');
  });

  it('rechaza un estado editable invalido', async () => {
    mocks.rpc.mockResolvedValue({
      data: {
        ...DETALLE,
        editable: 'true',
      },
      error: null,
    });

    await expect(
      obtenerDetalleLecturaAdministrador(ID_LECTURA),
    ).rejects.toThrow('detalle valido');
  });

  it('maneja la falta de permisos', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: { code: '42501' },
    });

    await expect(
      obtenerDetalleLecturaAdministrador(ID_LECTURA),
    ).rejects.toThrow('No tienes permisos');
  });
});

// =====================================================
// 3. CREAR LECTURAS
// =====================================================

describe('crearLecturaAdministrador', () => {
  it('crea una lectura y devuelve su identificador', async () => {
    await expect(
      crearLecturaAdministrador(
        DATOS_LECTURA,
        [PREGUNTA],
      ),
    ).resolves.toBe(ID_LECTURA);

    expect(mocks.rpc).toHaveBeenCalledWith(
      'crear_lectura_administrador',
      {
        p_lectura: DATOS_LECTURA,
        p_preguntas: [PREGUNTA],
      },
    );
  });

  it('normaliza los espacios del contenido', async () => {
    await crearLecturaAdministrador(
      {
        ...DATOS_LECTURA,
        titulo: '  El pequeno colibri  ',
        descripcion: '  Una historia sobre la naturaleza.  ',
        contenido: '  Un colibri visitaba las flores del jardin.  ',
        imagen_url: '   ',
      },
      [
        {
          ...PREGUNTA,
          enunciado: '  Que animal visitaba las flores?  ',
          opciones: [
            ' Un colibri ',
            ' Una abeja ',
            ' Una mariposa ',
          ],
          respuesta_correcta: ' Un colibri ',
          explicacion: ' El colibri visitaba las flores. ',
        },
      ],
    );

    expect(mocks.rpc).toHaveBeenCalledWith(
      'crear_lectura_administrador',
      {
        p_lectura: DATOS_LECTURA,
        p_preguntas: [PREGUNTA],
      },
    );
  });

  it.each([
    { titulo: '' },
    { titulo: '   ' },
    { titulo: 'A'.repeat(151) },
    { descripcion: '' },
    { contenido: '' },
    { grado: 0 },
    { grado: 10 },
    { grado: 3.5 },
    { nivel: 0 },
    { nivel: 32768 },
    { nivel: 1.5 },
  ])('rechaza datos invalidos: %j', async (cambio) => {
    await expect(
      crearLecturaAdministrador(
        { ...DATOS_LECTURA, ...cambio },
        [PREGUNTA],
      ),
    ).rejects.toThrow();

    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('rechaza lecturas sin preguntas', async () => {
    await expect(
      crearLecturaAdministrador(DATOS_LECTURA, []),
    ).rejects.toThrow('entre 1 y 20 preguntas');

    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('rechaza mas de veinte preguntas', async () => {
    await expect(
      crearLecturaAdministrador(
        DATOS_LECTURA,
        Array.from({ length: 21 }, () => PREGUNTA),
      ),
    ).rejects.toThrow('entre 1 y 20 preguntas');

    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it.each([
    { enunciado: '' },
    { explicacion: '' },
    { opciones: ['Un colibri'] },
    { opciones: ['A', 'B', 'C', 'D', 'E'] },
    { opciones: ['Un colibri', ''] },
    { opciones: ['Un colibri', 'un colibri'] },
    { opciones: ['Un colibri', ' Un colibri '] },
    { respuesta_correcta: 'Un gato' },
  ])('rechaza preguntas invalidas: %j', async (cambio) => {
    await expect(
      crearLecturaAdministrador(
        DATOS_LECTURA,
        [{ ...PREGUNTA, ...cambio }],
      ),
    ).rejects.toThrow();

    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('rechaza una confirmacion de creacion invalida', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: null,
    });

    await expect(
      crearLecturaAdministrador(
        DATOS_LECTURA,
        [PREGUNTA],
      ),
    ).rejects.toThrow('confirmacion valida');
  });

  it('maneja errores de validacion del backend', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: {
        code: '22023',
        message: 'Contenido invalido.',
      },
    });

    await expect(
      crearLecturaAdministrador(
        DATOS_LECTURA,
        [PREGUNTA],
      ),
    ).rejects.toThrow('Contenido invalido.');
  });

  it('maneja errores inesperados de Supabase', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: { code: 'XX000' },
    });

    await expect(
      crearLecturaAdministrador(
        DATOS_LECTURA,
        [PREGUNTA],
      ),
    ).rejects.toThrow('No se pudo crear la lectura.');
  });
});

// =====================================================
// 4. EDITAR LECTURAS
// =====================================================

describe('editarLecturaAdministrador', () => {
  it('envia correctamente los datos de edicion', async () => {
    const datos = {
      ...DATOS_LECTURA,
      titulo: 'Titulo actualizado',
    };

    await expect(
      editarLecturaAdministrador(
        ID_LECTURA,
        datos,
        [PREGUNTA],
      ),
    ).resolves.toBe(ID_LECTURA);

    expect(mocks.rpc).toHaveBeenCalledWith(
      'editar_lectura_administrador',
      {
        p_lectura_id: ID_LECTURA,
        p_lectura: datos,
        p_preguntas: [PREGUNTA],
      },
    );
  });

  it('rechaza un identificador invalido', async () => {
    await expect(
      editarLecturaAdministrador(
        'invalido',
        DATOS_LECTURA,
        [PREGUNTA],
      ),
    ).rejects.toThrow('Identificador');

    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('rechaza datos de lectura invalidos', async () => {
    await expect(
      editarLecturaAdministrador(
        ID_LECTURA,
        { ...DATOS_LECTURA, titulo: '' },
        [PREGUNTA],
      ),
    ).rejects.toThrow('titulo');

    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('rechaza preguntas invalidas', async () => {
    await expect(
      editarLecturaAdministrador(
        ID_LECTURA,
        DATOS_LECTURA,
        [],
      ),
    ).rejects.toThrow('preguntas');

    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('maneja el bloqueo de lecturas publicadas', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: {
        code: '22023',
        message: 'Retira la publicacion antes de editar.',
      },
    });

    await expect(
      editarLecturaAdministrador(
        ID_LECTURA,
        DATOS_LECTURA,
        [PREGUNTA],
      ),
    ).rejects.toThrow('Retira la publicacion');
  });

  it('maneja el bloqueo de lecturas con historial', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: {
        code: '22023',
        message: 'No se puede modificar una lectura con intentos registrados.',
      },
    });

    await expect(
      editarLecturaAdministrador(
        ID_LECTURA,
        DATOS_LECTURA,
        [PREGUNTA],
      ),
    ).rejects.toThrow('intentos registrados');
  });

  it('rechaza una confirmacion de otro identificador', async () => {
    mocks.rpc.mockResolvedValue({
      data: OTRO_ID,
      error: null,
    });

    await expect(
      editarLecturaAdministrador(
        ID_LECTURA,
        DATOS_LECTURA,
        [PREGUNTA],
      ),
    ).rejects.toThrow('confirmacion valida');
  });

  it('maneja errores inesperados de edicion', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: { code: 'XX000' },
    });

    await expect(
      editarLecturaAdministrador(
        ID_LECTURA,
        DATOS_LECTURA,
        [PREGUNTA],
      ),
    ).rejects.toThrow('No se pudo editar la lectura.');
  });
});

// =====================================================
// 5. PUBLICAR Y RETIRAR LECTURAS
// =====================================================

describe('cambiarPublicacionLectura', () => {
  it.each([true, false])(
    'cambia el estado de publicacion a %s',
    async (publicada) => {
      await expect(
        cambiarPublicacionLectura(
          ID_LECTURA,
          publicada,
        ),
      ).resolves.toBe(ID_LECTURA);

      expect(mocks.rpc).toHaveBeenCalledWith(
        'cambiar_publicacion_lectura',
        {
          p_lectura_id: ID_LECTURA,
          p_publicada: publicada,
        },
      );
    },
  );

  it('rechaza un identificador invalido', async () => {
    await expect(
      cambiarPublicacionLectura('invalido', true),
    ).rejects.toThrow('Identificador');

    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('rechaza un estado que no sea booleano', async () => {
    await expect(
      cambiarPublicacionLectura(
        ID_LECTURA,
        'true' as unknown as boolean,
      ),
    ).rejects.toThrow('Estado de publicacion invalido');

    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('maneja la falta de permisos', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: { code: '42501' },
    });

    await expect(
      cambiarPublicacionLectura(ID_LECTURA, true),
    ).rejects.toThrow('No tienes permisos');
  });

  it('maneja las restricciones de publicacion', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: {
        code: '22023',
        message: 'La lectura debe tener entre 1 y 20 preguntas.',
      },
    });

    await expect(
      cambiarPublicacionLectura(ID_LECTURA, true),
    ).rejects.toThrow('entre 1 y 20 preguntas');
  });

  it('rechaza una confirmacion invalida', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: null,
    });

    await expect(
      cambiarPublicacionLectura(ID_LECTURA, true),
    ).rejects.toThrow('confirmacion valida');
  });

  it('maneja errores inesperados de publicacion', async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: { code: 'XX000' },
    });

    await expect(
      cambiarPublicacionLectura(ID_LECTURA, true),
    ).rejects.toThrow(
      'No se pudo cambiar el estado de publicacion.',
    );
  });
});
