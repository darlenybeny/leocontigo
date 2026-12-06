import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from "vitest";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  order: vi.fn(),
  insert: vi.fn(),
  delete: vi.fn(),
  eq: vi.fn(),
  single: vi.fn()
}));

vi.mock("../infraestructura/supabase", () => ({
  supabase: {
    from: mocks.from
  }
}));

import {
  obtenerAsignacionesAdministrador,
  crearAsignacion,
  retirarAsignacion
} from "./servicioAsignaciones";

const DOCENTE_ID =
  "204832bb-879f-4c3e-877a-3fae33300ddd";

const datosValidos = {
  docente_id: DOCENTE_ID,
  seccion_id: 4
};

const asignacionPrueba = {
  ...datosValidos,
  asignado_en: "2026-12-05T23:00:00Z"
};

beforeEach(() => {
  vi.resetAllMocks();

  mocks.from.mockReturnValue(mocks);
  mocks.select.mockReturnValue(mocks);
  mocks.insert.mockReturnValue(mocks);
  mocks.delete.mockReturnValue(mocks);
  mocks.eq.mockReturnValue(mocks);

  mocks.order.mockResolvedValue({
    data: [asignacionPrueba],
    error: null
  });

  mocks.single.mockResolvedValue({
    data: asignacionPrueba,
    error: null
  });
});

describe("obtenerAsignacionesAdministrador", () => {
  it("obtiene las asignaciones existentes", async () => {
    const resultado =
      await obtenerAsignacionesAdministrador();

    expect(resultado).toEqual([asignacionPrueba]);

    expect(mocks.from).toHaveBeenCalledWith(
      "docentes_secciones"
    );
  });

  it("consulta únicamente los campos necesarios", async () => {
    await obtenerAsignacionesAdministrador();

    expect(mocks.select).toHaveBeenCalledWith(
      "docente_id, seccion_id, asignado_en"
    );
  });

  it("ordena las asignaciones por fecha descendente", async () => {
    await obtenerAsignacionesAdministrador();

    expect(mocks.order).toHaveBeenCalledWith(
      "asignado_en",
      { ascending: false }
    );
  });

  it("devuelve una lista vacía cuando no hay asignaciones", async () => {
    mocks.order.mockResolvedValue({
      data: [],
      error: null
    });

    expect(
      await obtenerAsignacionesAdministrador()
    ).toEqual([]);
  });

  it("maneja errores de consulta", async () => {
    mocks.order.mockResolvedValue({
      data: null,
      error: { message: "Error de conexión" }
    });

    await expect(
      obtenerAsignacionesAdministrador()
    ).rejects.toThrow(
      "No se pudieron obtener las asignaciones."
    );
  });

  it("rechaza una respuesta sin datos", async () => {
    mocks.order.mockResolvedValue({
      data: null,
      error: null
    });

    await expect(
      obtenerAsignacionesAdministrador()
    ).rejects.toThrow(
      "No se pudieron obtener las asignaciones."
    );
  });
});

describe("crearAsignacion", () => {
  it("crea una asignación con datos válidos", async () => {
    const resultado =
      await crearAsignacion(datosValidos);

    expect(resultado).toEqual(asignacionPrueba);

    expect(mocks.from).toHaveBeenCalledWith(
      "docentes_secciones"
    );

    expect(mocks.insert).toHaveBeenCalledWith(
      datosValidos
    );

    expect(mocks.single).toHaveBeenCalledOnce();
  });

  it.each(["", " ", "docente-invalido"])(
    "rechaza el identificador de docente inválido %s",
    async (docente_id) => {
      await expect(
        crearAsignacion({
          ...datosValidos,
          docente_id
        })
      ).rejects.toThrow(
        "Selecciona un docente válido."
      );

      expect(mocks.from).not.toHaveBeenCalled();
    }
  );

  it.each([0, -1, 2.5, NaN, Infinity])(
    "rechaza el identificador de sección inválido %s",
    async (seccion_id) => {
      await expect(
        crearAsignacion({
          ...datosValidos,
          seccion_id
        })
      ).rejects.toThrow(
        "Selecciona una sección válida."
      );

      expect(mocks.from).not.toHaveBeenCalled();
    }
  );

  it("rechaza asignaciones duplicadas", async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: "23505" }
    });

    await expect(
      crearAsignacion(datosValidos)
    ).rejects.toThrow(
      "El docente ya está asignado a esta sección."
    );
  });

  it("maneja restricciones de permisos o estados inactivos", async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: "42501" }
    });

    await expect(
      crearAsignacion(datosValidos)
    ).rejects.toThrow(
      "No tienes permiso para realizar esta asignación o los datos seleccionados están inactivos."
    );
  });

  it("maneja errores de integridad referencial", async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: "23503" }
    });

    await expect(
      crearAsignacion(datosValidos)
    ).rejects.toThrow(
      "El docente o la sección seleccionada no es válida."
    );
  });

  it("maneja errores generales de creación", async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: "50000" }
    });

    await expect(
      crearAsignacion(datosValidos)
    ).rejects.toThrow(
      "No se pudo crear la asignación."
    );
  });

  it("rechaza una creación sin datos de respuesta", async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: null
    });

    await expect(
      crearAsignacion(datosValidos)
    ).rejects.toThrow(
      "No se pudo crear la asignación."
    );
  });
});

describe("retirarAsignacion", () => {
  beforeEach(() => {
    mocks.select.mockResolvedValue({
      data: [datosValidos],
      error: null
    });
  });

  it("retira una asignación existente", async () => {
    await expect(
      retirarAsignacion(DOCENTE_ID, 4)
    ).resolves.toBeUndefined();

    expect(mocks.from).toHaveBeenCalledWith(
      "docentes_secciones"
    );

    expect(mocks.delete).toHaveBeenCalledOnce();
  });

  it("utiliza ambos identificadores para retirar la asignación", async () => {
    await retirarAsignacion(DOCENTE_ID, 4);

    expect(mocks.eq).toHaveBeenNthCalledWith(
      1,
      "docente_id",
      DOCENTE_ID
    );

    expect(mocks.eq).toHaveBeenNthCalledWith(
      2,
      "seccion_id",
      4
    );
  });

  it("solicita los identificadores de la fila eliminada", async () => {
    await retirarAsignacion(DOCENTE_ID, 4);

    expect(mocks.select).toHaveBeenCalledWith(
      "docente_id, seccion_id"
    );
  });

  it("rechaza un identificador de docente inválido", async () => {
    await expect(
      retirarAsignacion("invalido", 4)
    ).rejects.toThrow(
      "Selecciona un docente válido."
    );

    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rechaza un identificador de sección inválido", async () => {
    await expect(
      retirarAsignacion(DOCENTE_ID, 0)
    ).rejects.toThrow(
      "Selecciona una sección válida."
    );

    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("maneja errores de eliminación", async () => {
    mocks.select.mockResolvedValue({
      data: null,
      error: { code: "42501" }
    });

    await expect(
      retirarAsignacion(DOCENTE_ID, 4)
    ).rejects.toThrow(
      "No se pudo retirar la asignación."
    );
  });

  it("detecta cuando ninguna fila fue eliminada", async () => {
    mocks.select.mockResolvedValue({
      data: [],
      error: null
    });

    await expect(
      retirarAsignacion(DOCENTE_ID, 4)
    ).rejects.toThrow(
      "La asignación no existe o no tienes permiso para retirarla."
    );
  });

  it("rechaza una eliminación sin datos de respuesta", async () => {
    mocks.select.mockResolvedValue({
      data: null,
      error: null
    });

    await expect(
      retirarAsignacion(DOCENTE_ID, 4)
    ).rejects.toThrow(
      "La asignación no existe o no tienes permiso para retirarla."
    );
  });

  it("detecta una cantidad inesperada de filas eliminadas", async () => {
    mocks.select.mockResolvedValue({
      data: [
        datosValidos,
        { ...datosValidos, seccion_id: 5 }
      ],
      error: null
    });

    await expect(
      retirarAsignacion(DOCENTE_ID, 4)
    ).rejects.toThrow(
      "La asignación no existe o no tienes permiso para retirarla."
    );
  });
});